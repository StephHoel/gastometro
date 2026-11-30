import React from 'react'
import { fireEvent, render, waitFor } from '@testing-library/react-native'
import { useLocalSearchParams } from 'expo-router'
import Add from '@/app/list/add'
import Edit from '@/app/list/edit/[id]'
import { ROUTES } from '@/constants/routes'
import { useCartStore } from '@/stores/CartStore'
import { mockPush } from '../setup/mocks/expo-router'

describe('rotas de criação e edição de produto', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    ;(useLocalSearchParams as jest.Mock).mockReturnValue({})

    useCartStore.setState({
      lists: [{ id: 'list-1', name: 'Mercado', products: [] }],
      activeListId: 'list-1',
      products: [],
    })
  })

  it('cria produto pela rota e persiste os campos informados', async () => {
    const screen = await render(<Add />)

    await fireEvent.changeText(screen.getByLabelText('Item'), 'Arroz')
    await fireEvent.changeText(screen.getByLabelText('Quantidade'), '2')
    await fireEvent.changeText(screen.getByLabelText('Preço'), '12,50')
    await fireEvent.press(screen.getByRole('button', { name: 'Adicionar produto à lista' }))

    await waitFor(() => {
      expect(useCartStore.getState().products).toEqual([
        expect.objectContaining({
          item: 'Arroz',
          quantity: '2',
          price: '12,50',
          collected: false,
        }),
      ])
      expect(mockPush).toHaveBeenCalledWith(ROUTES.Index)
    })
  })

  it('carrega e atualiza o produto identificado pelo parâmetro da rota', async () => {
    const product = {
      id: 'product-1',
      item: 'Arroz',
      quantity: '2',
      price: '12,50',
      collected: true,
    }
    useCartStore.setState({
      lists: [{ id: 'list-1', name: 'Mercado', products: [product] }],
      activeListId: 'list-1',
      products: [product],
    })
    ;(useLocalSearchParams as jest.Mock).mockReturnValue({ id: 'product-1' })

    const screen = await render(<Edit />)

    await waitFor(() => {
      expect(screen.getByLabelText('Item').props.value).toBe('Arroz')
      expect(screen.getByLabelText('Quantidade').props.value).toBe('2')
      expect(screen.getByLabelText('Preço').props.value).toBe('12,50')
    })

    await fireEvent.changeText(screen.getByLabelText('Item'), 'Arroz integral')
    await fireEvent.changeText(screen.getByLabelText('Quantidade'), '3')
    await fireEvent.changeText(screen.getByLabelText('Preço'), '15,90')
    await fireEvent.press(screen.getByRole('button', { name: 'Salvar alterações do produto Arroz' }))

    await waitFor(() => {
      expect(useCartStore.getState().products).toEqual([
        expect.objectContaining({
          id: 'product-1',
          item: 'Arroz integral',
          quantity: '3',
          price: '15,90',
          collected: true,
        }),
      ])
      expect(mockPush).toHaveBeenCalledWith(ROUTES.Index)
    })
  })

  it('mantém a rota de edição renderizável quando o identificador não encontra produto', async () => {
    ;(useLocalSearchParams as jest.Mock).mockReturnValue({ id: 'inexistente' })

    const screen = await render(<Edit />)

    expect(screen.getByLabelText('Item').props.value).toBe('')
    expect(screen.getByRole('button', { name: 'Adicionar produto à lista' })).toBeTruthy()
  })
})
