import React, { createRef } from 'react'
import type { CustomAlertRef } from '@/interfaces/CustomAlertRef'
import { fireEvent, render } from '@testing-library/react-native'
import { AlertService } from '@/services/AlertService'

const mockPush = jest.fn()
jest.mock('expo-router', () => ({ useRouter: () => ({ push: mockPush }) }))
jest.mock('@/services/AlertService', () => ({ AlertService: { removeReminder: jest.fn() } }))
import { ReminderItem } from '@/components/Reminder/ReminderItem'
import { makeReminder } from '../setup/helpers/reminder-test-factories'

describe('Acessibilidade das ações individuais de lembretes', () => {
  it('expõe nome contextual e dica para editar e remover o lembrete', async () => {
    const item = makeReminder({
      id: 'reminder-item-a11y',
      title: 'Comprar café',
      listId: 'list-a11y',
      enabled: true,
      datetimeISO: '2099-01-01T10:00:00.000Z',
    })
    const alertRef = createRef<CustomAlertRef>()
    const screen = await render(<ReminderItem item={item} alertRef={alertRef} />)

    expect(screen.getByRole('button', { name: /Editar lembrete Comprar café/ })).toBeTruthy()
    const remove = screen.getByRole('button', { name: 'Remover lembrete Comprar café' })
    expect(remove.props.accessibilityHint).toBe('Remove este lembrete')
  })
  it('mantém ações editáveis e removíveis identificadas durante a interação', async () => {
    const item = makeReminder({ id: 'reminder-action-a11y', title: 'Comprar leite', listId: 'list-a11y', enabled: false, datetimeISO: '2099-01-01T10:00:00.000Z' })
    const alertRef = createRef<CustomAlertRef>()
    const screen = await render(<ReminderItem item={item} alertRef={alertRef} />)
    const edit = screen.getByRole('button', { name: /Editar lembrete Comprar leite/ })
    const remove = screen.getByRole('button', { name: 'Remover lembrete Comprar leite' })

    expect(edit.props.accessibilityLabel).toContain('Comprar leite')
    expect(edit.props.accessibilityLabel).toContain('Desativado')
    await fireEvent.press(edit)
    expect(mockPush).toHaveBeenCalledWith(expect.stringContaining('/reminders/'))

    await fireEvent.press(remove)
    expect(AlertService.removeReminder).toHaveBeenCalledWith(expect.any(Function))
  })
})
