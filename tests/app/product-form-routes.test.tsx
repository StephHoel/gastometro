import React from 'react'
import { render } from '@testing-library/react-native'
import Add from '@/app/list/add'
import Edit from '@/app/list/edit/[id]'
import { INPUTS } from '@/constants/text/inputs'

const mockUseLocalSearchParams = jest.fn()
const mockGetProduct = jest.fn()

jest.mock('expo-router', () => ({
  useLocalSearchParams: () => mockUseLocalSearchParams(),
}))

jest.mock('@/stores/CartStore', () => ({
  useCartStore: () => ({ get: (id: string) => mockGetProduct(id) }),
}))

jest.mock('@/components/Form', () => {
  const ReactModule = jest.requireActual('react') as typeof import('react')
  const { Text, View } = jest.requireActual('react-native') as typeof import('react-native')

  return {
    Form: ({ data, buttonTitle, children }: { data?: { item: string }; buttonTitle: string; children: React.ReactNode }) =>
      ReactModule.createElement(
        View,
        { testID: 'product-form' },
        ReactModule.createElement(Text, { testID: 'form-title' }, buttonTitle),
        ReactModule.createElement(Text, { testID: 'form-product' }, data?.item ?? 'novo produto'),
        children,
      ),
  }
})

jest.mock('@/components/Header', () => ({
  Header: () => {
    const ReactModule = jest.requireActual('react') as typeof import('react')
    const { Text } = jest.requireActual('react-native') as typeof import('react-native')
    return ReactModule.createElement(Text, null, 'Cabeçalho')
  },
}))

jest.mock('@/components/Icons', () => ({
  AddIcon: () => {
    const ReactModule = jest.requireActual('react') as typeof import('react')
    const { Text } = jest.requireActual('react-native') as typeof import('react-native')
    return ReactModule.createElement(Text, null, 'Ícone adicionar')
  },
  EditIcon: () => {
    const ReactModule = jest.requireActual('react') as typeof import('react')
    const { Text } = jest.requireActual('react-native') as typeof import('react-native')
    return ReactModule.createElement(Text, null, 'Ícone editar')
  },
}))

jest.mock('@/components/Screen', () => ({
  KeyboardScreen: ({ children }: { children: React.ReactNode }) => {
    const ReactModule = jest.requireActual('react') as typeof import('react')
    const { View } = jest.requireActual('react-native') as typeof import('react-native')
    return ReactModule.createElement(View, null, children)
  },
}))

describe('rotas de criação e edição de produto', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('renderiza o formulário de criação com o título e ícone corretos', async () => {
    const { getByTestId, getByText } = await render(<Add />)

    expect(getByTestId('form-title').props.children).toBe(INPUTS.buttons.add)
    expect(getByTestId('form-product').props.children).toBe('novo produto')
    expect(getByText('Ícone adicionar')).toBeTruthy()
    expect(getByText('Cabeçalho')).toBeTruthy()
  })

  it('carrega o produto identificado pela rota e apresenta o formulário de edição', async () => {
    const product = {
      id: 'product-1',
      item: 'Arroz',
      quantity: '2',
      price: '12,50',
      collected: true,
    }
    mockUseLocalSearchParams.mockReturnValue({ id: 'product-1' })
    mockGetProduct.mockReturnValue(product)

    const { getByTestId, getByText } = await render(<Edit />)

    expect(mockGetProduct).toHaveBeenCalledWith('product-1')
    expect(getByTestId('form-title').props.children).toBe(INPUTS.buttons.edit)
    expect(getByTestId('form-product').props.children).toBe('Arroz')
    expect(getByText('Ícone editar')).toBeTruthy()
  })

  it('mantém o formulário de edição renderizável quando o identificador não encontra produto', async () => {
    mockUseLocalSearchParams.mockReturnValue({ id: 'inexistente' })
    mockGetProduct.mockReturnValue(undefined)

    const { getByTestId } = await render(<Edit />)

    expect(mockGetProduct).toHaveBeenCalledWith('inexistente')
    expect(getByTestId('form-product').props.children).toBe('novo produto')
  })
})
