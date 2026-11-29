import React, { createRef } from 'react'
import { act, fireEvent, render } from '@testing-library/react-native'
import { CustomAlert } from '@/components/CustomAlert'
import type { CustomAlertRef } from '@/interfaces/CustomAlertRef'

describe('Acessibilidade de alertas e diálogos', () => {
  it('expõe mensagem como alerta e mantém o diálogo modal para tecnologias assistivas', async () => {
    const alertRef = createRef<CustomAlertRef>()
    const screen = await render(<CustomAlert ref={alertRef} />)

    await act(() => {
      alertRef.current?.showAlert({
        title: 'Remover conta',
        message: 'Deseja remover Internet?',
        buttons: [{ text: 'Remover', action: jest.fn() }],
      })
    })

    expect(screen.getByText('Remover conta').props.accessibilityRole).toBe('header')
    expect(screen.getByText('Deseja remover Internet?').props.accessibilityRole).toBe('alert')
    expect(screen.getByText('Deseja remover Internet?').props.accessibilityLiveRegion).toBe('assertive')
    const dialog = screen.getByTestId('custom-alert-dialog')
    expect(dialog.props.accessibilityLabel).toBe('Remover conta')
    expect(dialog.props.role).toBe('dialog')
    expect(dialog.props['aria-modal']).toBe('true')
    expect(dialog.props['aria-label']).toBe('Remover conta')
    expect(screen.queryByTestId('custom-alert-content')).toBeNull()
  })

  it('oferece ações com nomes claros e executa confirmação uma única vez', async () => {
    const alertRef = createRef<CustomAlertRef>()
    const confirm = jest.fn()
    const screen = await render(<CustomAlert ref={alertRef} />)

    await act(() => {
      alertRef.current?.showAlert({
        title: 'Excluir lista',
        message: 'Deseja excluir a lista Compras?',
        buttons: [{ text: 'Excluir lista Compras', action: confirm }],
      })
    })

    const confirmButton = screen.getByRole('button', { name: 'Excluir lista Compras' })
    const cancelButton = screen.getByRole('button', { name: 'Cancelar' })

    await fireEvent.press(confirmButton)
    expect(confirm).toHaveBeenCalledTimes(1)
    expect(screen.queryByText('Deseja excluir a lista Compras?')).toBeNull()
    expect(cancelButton).toBeTruthy()
  })

  it('fecha o diálogo pelo controle de cancelamento sem executar a confirmação', async () => {
    const alertRef = createRef<CustomAlertRef>()
    const confirm = jest.fn()
    const screen = await render(<CustomAlert ref={alertRef} />)

    await act(() => {
      alertRef.current?.showAlert({
        title: 'Remover lista',
        message: 'Deseja remover a lista Compras?',
        buttons: [{ text: 'Remover', action: confirm }],
      })
    })

    const cancel = screen.getByRole('button', { name: 'Cancelar' })
    expect(cancel.props.accessibilityRole).toBe('button')
    await fireEvent.press(cancel)

    expect(confirm).not.toHaveBeenCalled()
    expect(screen.queryByTestId('custom-alert-dialog')).toBeNull()
  })

  it('não adiciona uma ação de cancelamento redundante ao alerta informativo', async () => {
    const alertRef = createRef<CustomAlertRef>()
    const screen = await render(<CustomAlert ref={alertRef} />)

    await act(() => {
      alertRef.current?.showAlert({
        title: 'Operação concluída',
        message: 'A lista foi salva.',
        buttons: [{ text: 'OK', action: jest.fn() }],
      })
    })

    expect(screen.getByRole('button', { name: 'OK' })).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Cancelar' })).toBeNull()
  })
  it('isola o conteúdo do diálogo e permite fechá-lo pelo escape assistivo', async () => {
    const alertRef = createRef<CustomAlertRef>()
    const screen = await render(<CustomAlert ref={alertRef} />)

    await act(() => {
      alertRef.current?.showAlert({
        title: 'Confirmação',
        message: 'Deseja continuar?',
        buttons: [{ text: 'Continuar', action: jest.fn() }],
      })
    })

    const dialog = screen.getByTestId('custom-alert-dialog')
    expect(dialog.props.accessibilityViewIsModal).toBe(true)
    expect(dialog.props.onAccessibilityEscape).toEqual(expect.any(Function))

    await act(() => dialog.props.onAccessibilityEscape())
    expect(screen.queryByTestId('custom-alert-dialog')).toBeNull()
  })

  it('fecha o diálogo pela tecla Escape na web', async () => {
    const alertRef = createRef<CustomAlertRef>()
    const screen = await render(<CustomAlert ref={alertRef} />)

    await act(() => {
      alertRef.current?.showAlert({
        title: 'Confirmação',
        message: 'Deseja continuar?',
        buttons: [{ text: 'Continuar', action: jest.fn() }],
      })
    })

    const dialog = screen.getByTestId('custom-alert-dialog')
    const preventDefault = jest.fn()

    await act(() => dialog.props.onKeyDown({ nativeEvent: { key: 'Escape' }, preventDefault }))
    expect(preventDefault).toHaveBeenCalledTimes(1)
    expect(screen.queryByTestId('custom-alert-dialog')).toBeNull()
  })

})