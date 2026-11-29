import React from 'react'
import { fireEvent, render } from '@testing-library/react-native'
import { HeaderActions } from '@/components/HeaderActions'

const mockPush = jest.fn()
const mockShare = jest.fn()
const mockPaste = jest.fn()

jest.mock('expo-router', () => ({ useRouter: () => ({ push: mockPush }) }))
jest.mock('@/hooks/useParams', () => ({ useListIdParam: () => 'list-a11y' }))
jest.mock('@/stores/CartStore', () => ({
  useCartStore: () => ({ products: [{ id: 'p1', item: 'Arroz' }] }),
}))
jest.mock('@/services/AlertService', () => ({
  AlertService: { share: (...args: unknown[]) => mockShare(...args), paste: (...args: unknown[]) => mockPaste(...args) },
}))

describe('Acessibilidade das ações do cabeçalho', () => {
  beforeEach(() => jest.clearAllMocks())

  it('expõe ações principais com nomes acessíveis e navegação contextual', async () => {
    const screen = await render(<HeaderActions routeName="index" activeListId="list-a11y" />)
    const backup = screen.getByRole('button', { name: 'Abrir backup e restauração' })
    const reminders = screen.getByRole('button', { name: 'Abrir lembretes da lista ativa' })
    const clear = screen.getByRole('button', { name: 'Limpar itens da lista ativa' })
    const share = screen.getByRole('button', { name: 'Compartilhar lista atual' })

    expect(backup.props.accessibilityRole).toBe('button')
    expect(reminders.props.accessibilityRole).toBe('button')
    expect(share.props.accessibilityRole).toBe('button')
    expect(clear.props.accessibilityRole).toBe('button')

    await fireEvent.press(backup)
    expect(mockPush).toHaveBeenCalledWith('/backup')
    await fireEvent.press(reminders)
    expect(mockPush).toHaveBeenCalledWith('/reminders/list-a11y')
    await fireEvent.press(share)
    expect(mockShare).toHaveBeenCalled()
    expect(clear).toBeTruthy()
  })

  it('identifica os atalhos para cadastrar lugar e item na comparação', async () => {
    const screen = await render(<HeaderActions routeName="price-comparison" />)
    await fireEvent.press(screen.getByRole('button', { name: 'Cadastrar lugar' }))
    await fireEvent.press(screen.getByRole('button', { name: 'Cadastrar item' }))
    expect(mockPush).toHaveBeenNthCalledWith(1, '/price-comparison/market/add')
    expect(mockPush).toHaveBeenNthCalledWith(2, '/price-comparison/cart/add')
  })
})
