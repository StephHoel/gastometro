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
    const dialog = screen.getByTestId('custom-alert-content')
    expect(dialog.props.accessibilityLabel).toBe('Remover conta')
    expect(dialog.props.accessibilityViewIsModal).toBe(true)
    expect(dialog.props.role).toBeUndefined()
    expect(dialog.props['aria-modal']).toBeUndefined()
    expect(dialog.props['aria-label']).toBeUndefined()
  }, 10000)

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


  it('ativa a confirmação por Enter e Espaço e fecha o diálogo', async () => {
    const alertRef = createRef<CustomAlertRef>()
    const confirm = jest.fn()
    const screen = await render(<CustomAlert ref={alertRef} />)

    await act(() => {
      alertRef.current?.showAlert({
        title: 'Remover lista',
        message: 'Deseja remover Compras?',
        buttons: [{ text: 'Remover', action: confirm }],
      })
    })

    const confirmButton = screen.getByRole('button', { name: 'Remover' })
    expect(confirmButton.props.focusable).toBe(true)
    const dialog = screen.getByTestId('custom-alert-content')
    const enterPreventDefault = jest.fn()
    const enterStopPropagation = jest.fn()

    // No React Native Web, os eventos de teclado dos controles propagam até
    // o contêiner do diálogo. O teste exercita o mesmo ponto de entrada usado no navegador.
    await act(() => dialog.props.onKeyDownCapture({
      nativeEvent: { key: 'Enter' },
      preventDefault: enterPreventDefault,
      stopPropagation: enterStopPropagation,
    }))

    expect(enterPreventDefault).toHaveBeenCalledTimes(1)
    expect(enterStopPropagation).toHaveBeenCalledTimes(1)
    expect(confirm).toHaveBeenCalledTimes(1)
    expect(screen.queryByTestId('custom-alert-content')).toBeNull()

    await act(() => {
      alertRef.current?.showAlert({
        title: 'Remover lista',
        message: 'Deseja remover Compras?',
        buttons: [{ text: 'Remover', action: confirm }],
      })
    })

    const spaceButton = screen.getByRole('button', { name: 'Remover' })
    expect(spaceButton.props.focusable).toBe(true)
    const spaceDialog = screen.getByTestId('custom-alert-content')
    const spacePreventDefault = jest.fn()
    const spaceStopPropagation = jest.fn()

    await act(() => spaceDialog.props.onKeyUpCapture({
      nativeEvent: { key: ' ' },
      preventDefault: spacePreventDefault,
      stopPropagation: spaceStopPropagation,
    }))

    expect(spacePreventDefault).toHaveBeenCalledTimes(1)
    expect(spaceStopPropagation).toHaveBeenCalledTimes(1)
    expect(confirm).toHaveBeenCalledTimes(2)
    expect(screen.queryByTestId('custom-alert-content')).toBeNull()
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
    expect(screen.queryByTestId('custom-alert-content')).toBeNull()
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

    const dialog = screen.getByTestId('custom-alert-content')
    expect(dialog.props.accessibilityViewIsModal).toBe(true)
    expect(dialog.props.onAccessibilityEscape).toEqual(expect.any(Function))

    await act(() => dialog.props.onAccessibilityEscape())
    expect(screen.queryByTestId('custom-alert-content')).toBeNull()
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

    const dialog = screen.getByTestId('custom-alert-content')
    const preventDefault = jest.fn()
    const stopPropagation = jest.fn()

    await act(() => dialog.props.onKeyDownCapture({
      nativeEvent: { key: 'Escape' },
      preventDefault,
      stopPropagation,
    }))
    expect(preventDefault).toHaveBeenCalledTimes(1)
    expect(stopPropagation).toHaveBeenCalledTimes(1)
    expect(screen.queryByTestId('custom-alert-content')).toBeNull()
  })

})