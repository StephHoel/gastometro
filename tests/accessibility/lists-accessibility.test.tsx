import React from 'react'
import { fireEvent, render, waitFor } from '@testing-library/react-native'
import { LISTS } from '@/constants/text/lists'
import Lists from '@/app/(tabs)/lists'
import { useCartStore } from '@/stores/CartStore'

const mockPush = jest.fn()

jest.mock('expo-router', () => ({
  useRouter: () => ({ push: mockPush }),
  useFocusEffect: jest.fn(),
}))



jest.mock('@/components/Page', () => ({
  Page: ({ children, alertRef }: { children: React.ReactNode; alertRef: React.RefObject<import('@/interfaces/CustomAlertRef').CustomAlertRef | null> }) => {
    const ReactModule = require('react')
    const { CustomAlert: AlertComponent } = require('@/components/CustomAlert')
    return ReactModule.createElement(
      ReactModule.Fragment,
      null,
      ReactModule.createElement(AlertComponent, { ref: alertRef }),
      children,
    )
  },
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

  it('apresenta a confirmação de remoção no diálogo real e com contexto', async () => {
    const screen = await render(<Lists />)
    const remove = screen.getByRole('button', { name: 'Remover lista Farmácia' })

    expect(remove.props.accessibilityHint).toBe('Abre a confirmação para remover esta lista')
    await fireEvent.press(remove)

    expect(screen.getByTestId('custom-alert-content').props.accessibilityViewIsModal).toBe(true)
    expect(screen.getByTestId('custom-alert-content').props.accessibilityLabel).toBe(LISTS.confirm_remove_title)
    expect(screen.getByText(LISTS.confirm_remove_title)).toBeTruthy()
    expect(screen.getByText(LISTS.confirm_remove_message('Farmácia'))).toBeTruthy()
    expect(screen.getByRole('button', { name: LISTS.confirm_remove_button })).toBeTruthy()
    expect(useCartStore.getState().lists.some((list) => list.id === 'list-other')).toBe(true)
  })

  it('cancela a remoção pelo diálogo real sem alterar a lista', async () => {
    const screen = await render(<Lists />)
    await fireEvent.press(screen.getByRole('button', { name: 'Remover lista Farmácia' }))
    await fireEvent.press(screen.getByRole('button', { name: 'Cancelar' }))

    expect(useCartStore.getState().lists.some((list) => list.id === 'list-other')).toBe(true)
    expect(screen.queryByTestId('custom-alert-content')).toBeNull()
  })

  it('remove a lista somente após ativar a confirmação acessível real', async () => {
    const screen = await render(<Lists />)
    await fireEvent.press(screen.getByRole('button', { name: 'Remover lista Farmácia' }))
    await fireEvent.press(screen.getByRole('button', { name: LISTS.confirm_remove_button }))

    await waitFor(() => {
      expect(useCartStore.getState().lists.some((list) => list.id === 'list-other')).toBe(false)
    })
    expect(useCartStore.getState().activeListId).toBe('list-active')
  })

})
