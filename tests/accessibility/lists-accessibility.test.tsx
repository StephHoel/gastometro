import React from 'react'
import { fireEvent, render } from '@testing-library/react-native'
import Lists from '@/app/(tabs)/lists'
import { useCartStore } from '@/stores/CartStore'

const mockShowAlert = jest.fn()
const mockPush = jest.fn()

jest.mock('expo-router', () => ({
  useRouter: () => ({ push: mockPush }),
}))

jest.mock('@/hooks/useInitAlert', () => ({
  useInitAlert: (ref: { current: unknown }) => {
    ref.current = { showAlert: mockShowAlert, hideAlert: jest.fn() }
  },
}))

jest.mock('@/components/Page', () => ({
  Page: ({ children }: { children: React.ReactNode }) => children,
}))

jest.mock('@/stores/ReminderStore', () => ({
  useReminderStore: () => ({ getByListId: () => [] }),
}))

jest.mock('@/services/ReminderOrchestrator', () => ({
  ReminderOrchestrator: { removeByListId: jest.fn(async () => undefined) },
}))

describe('Acessibilidade do gerenciamento de listas', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    useCartStore.setState({
      lists: [
        { id: 'list-active', name: 'Compras', products: [] },
        { id: 'list-other', name: 'Farmácia', products: [] },
      ],
      activeListId: 'list-active',
    })
  })

  it('identifica a criação e a seleção de listas com nomes e estados acessíveis', async () => {
    const screen = await render(<Lists />)

    expect(screen.getByLabelText('Nome da nova lista').props.accessibilityHint).toBe(
      'Digite um nome para criar uma lista de compras',
    )
    expect(screen.getByRole('button', { name: 'Selecionar lista Compras' }).props.accessibilityState).toEqual({
      selected: true,
    })
    expect(screen.getByRole('button', { name: 'Selecionar lista Farmácia' }).props.accessibilityState).toEqual({
      selected: false,
    })

    await fireEvent.press(screen.getByRole('button', { name: 'Selecionar lista Farmácia' }))
    expect(useCartStore.getState().activeListId).toBe('list-other')
    expect(mockPush).toHaveBeenCalled()
  })

  it('mantém o campo e as ações acessíveis durante a renomeação', async () => {
    const screen = await render(<Lists />)

    await fireEvent.press(screen.getByRole('button', { name: 'Renomear lista Farmácia' }))
    const nameInput = screen.getByLabelText('Nome da lista Farmácia')
    expect(nameInput.props.accessibilityHint).toBe('Edite o nome e salve as alterações')

    await fireEvent.changeText(nameInput, 'Drogaria')
    await fireEvent.press(screen.getByRole('button', { name: 'Salvar nome da lista Farmácia' }))

    expect(useCartStore.getState().lists.find((list) => list.id === 'list-other')?.name).toBe('Drogaria')
  })

  it('cria uma lista a partir do campo identificado e limpa o campo após salvar', async () => {
    const screen = await render(<Lists />)
    const input = screen.getByLabelText('Nome da nova lista')

    await fireEvent.changeText(input, 'Feira')
    await fireEvent.press(screen.getByRole('button', { name: 'Criar lista' }))

    expect(useCartStore.getState().lists.some((list) => list.name === 'Feira')).toBe(true)
    expect(screen.getByLabelText('Nome da nova lista').props.value).toBe('')
  })

  it('identifica a ação de remoção e apresenta confirmação contextual', async () => {
    const screen = await render(<Lists />)
    const remove = screen.getByRole('button', { name: 'Remover lista Farmácia' })

    expect(remove.props.accessibilityHint).toBe('Abre a confirmação para remover esta lista')
    await fireEvent.press(remove)

    expect(mockShowAlert).toHaveBeenCalledWith(expect.objectContaining({
      title: 'Remover lista',
      message: expect.stringContaining('Farmácia'),
    }))
    expect(mockShowAlert.mock.calls[0][0].buttons[0].text).toBeTruthy()
  })

  it('conclui a remoção somente após a confirmação acessível', async () => {
    const screen = await render(<Lists />)
    await fireEvent.press(screen.getByRole('button', { name: 'Remover lista Farmácia' }))

    const confirmation = mockShowAlert.mock.calls[0][0]
    expect(confirmation.title).toBe('Remover lista')
    expect(confirmation.message).toContain('Farmácia')
    expect(confirmation.buttons[0].text).toBeTruthy()

    await confirmation.buttons[0].action()

    expect(useCartStore.getState().lists.some((list) => list.id === 'list-other')).toBe(false)
    expect(useCartStore.getState().activeListId).toBe('list-active')
  })

})
