import React, { createRef } from 'react'
import { act, fireEvent, render } from '@testing-library/react-native'
import { Platform } from 'react-native'
import { CustomAlert } from '@/components/CustomAlert'
import type { CustomAlertRef } from '@/interfaces/CustomAlertRef'

describe('CustomAlert', () => {
  it('deve exibir título, mensagem e botões com nomes acessíveis quando há múltiplas ações', async () => {
    const ref = createRef<CustomAlertRef>()
    const { getByText, getByRole } = await render(<CustomAlert ref={ref} />)

    await act(() => {
      ref.current?.showAlert({
        title: 'Título',
        message: 'Mensagem',
        buttons: [
          { text: 'OK', action: jest.fn() },
          { text: 'Outra ação', action: jest.fn() },
        ],
      })
    })

    expect(getByText('Título').props.accessibilityRole).toBe('header')
    expect(getByText('Mensagem').props.accessibilityLiveRegion).toBe('assertive')
    expect(getByText('Cancelar')).toBeTruthy()
    expect(getByRole('button', { name: 'OK' })).toBeTruthy()
    expect(getByRole('button', { name: 'Outra ação' })).toBeTruthy()
    expect(getByRole('button', { name: 'Cancelar' })).toBeTruthy()
  })

  it('deve manter um único botão OK sem adicionar cancelar', async () => {
    const ref = createRef<CustomAlertRef>()
    const { getByRole, queryByText } = await render(<CustomAlert ref={ref} />)

    const action = jest.fn()
    await act(() => {
      ref.current?.showAlert({
        title: 'Título',
        message: 'Mensagem',
        buttons: [{ text: 'OK', action }],
      })
    })

    await fireEvent.press(getByRole('button', { name: 'OK' }))

    expect(action).toHaveBeenCalledTimes(1)
    expect(queryByText('Cancelar')).toBeNull()
  })
  it('executa a ação confirmada, fecha o diálogo e dispara onClose', async () => {
    const ref = createRef<CustomAlertRef>()
    const confirm = jest.fn()
    const onClose = jest.fn()
    const screen = await render(<CustomAlert ref={ref} />)

    await act(() => {
      ref.current?.showAlert({
        title: 'Remover lista',
        message: 'Deseja remover Mercado?',
        buttons: [{ text: 'Remover', action: confirm }],
        onClose,
      })
    })

    await fireEvent.press(screen.getByRole('button', { name: 'Remover' }))

    expect(confirm).toHaveBeenCalledTimes(1)
    expect(onClose).toHaveBeenCalledTimes(1)
    expect(screen.queryByTestId('custom-alert-content')).toBeNull()
  })

  it('permite cancelar sem executar a ação principal e dispara onClose', async () => {
    const ref = createRef<CustomAlertRef>()
    const confirm = jest.fn()
    const onClose = jest.fn()
    const screen = await render(<CustomAlert ref={ref} />)

    await act(() => {
      ref.current?.showAlert({
        title: 'Excluir conta',
        message: 'Deseja excluir Internet?',
        buttons: [{ text: 'Excluir', action: confirm }],
        onClose,
      })
    })

    await fireEvent.press(screen.getByRole('button', { name: 'Cancelar' }))

    expect(confirm).not.toHaveBeenCalled()
    expect(onClose).toHaveBeenCalledTimes(1)
    expect(screen.queryByTestId('custom-alert-content')).toBeNull()
  })

  it('permite fechar o diálogo pela referência imperativa', async () => {
    const ref = createRef<CustomAlertRef>()
    const onClose = jest.fn()
    const screen = await render(<CustomAlert ref={ref} />)

    await act(() => {
      ref.current?.showAlert({
        title: 'Informação',
        message: 'Operação concluída.',
        buttons: [{ text: 'OK', action: jest.fn() }],
        onClose,
      })
    })

    await act(() => ref.current?.hideAlert())

    expect(onClose).toHaveBeenCalledTimes(1)
    expect(screen.queryByTestId('custom-alert-content')).toBeNull()
  })

  it('ativa a ação focada pelos eventos globais de teclado na web e restaura o foco', async () => {
    const originalDocument = Object.getOwnPropertyDescriptor(globalThis, 'document')
    const originalHTMLElement = Object.getOwnPropertyDescriptor(globalThis, 'HTMLElement')
    const platform = jest.replaceProperty(Platform, 'OS', 'web')
    class MockHTMLElement {
      isConnected = true
      focus = jest.fn()
    }
    const activeElement = new MockHTMLElement()
    const dialogElement = { contains: jest.fn(() => true) }
    const listeners = new Map<string, (event: KeyboardEvent) => void>()
    const documentMock = {
      activeElement,
      addEventListener: jest.fn((type: string, listener: (event: KeyboardEvent) => void) => {
        listeners.set(type, listener)
      }),
      removeEventListener: jest.fn(),
      querySelector: jest.fn(() => dialogElement),
    }

    Object.defineProperty(globalThis, 'HTMLElement', {
      configurable: true,
      value: MockHTMLElement,
    })
    Object.defineProperty(globalThis, 'document', {
      configurable: true,
      value: documentMock,
    })

    try {
      const ref = createRef<CustomAlertRef>()
      const firstAction = jest.fn()
      const secondAction = jest.fn()
      const screen = await render(<CustomAlert ref={ref} />)

      await act(() => {
        ref.current?.showAlert({
          title: 'Ações',
          message: 'Escolha uma ação.',
          buttons: [
            { text: 'Primeira ação', action: firstAction },
            { text: 'Segunda ação', action: secondAction },
          ],
        })
      })

      const secondButton = screen.getByRole('button', { name: 'Segunda ação' })
      await fireEvent(secondButton, 'focus')

      const event = {
        key: 'Enter',
        target: {},
        preventDefault: jest.fn(),
        stopPropagation: jest.fn(),
      }
      await act(() => listeners.get('keydown')?.(event as unknown as KeyboardEvent))

      expect(firstAction).not.toHaveBeenCalled()
      expect(secondAction).toHaveBeenCalledTimes(1)
      expect(event.preventDefault).toHaveBeenCalledTimes(1)
      expect(event.stopPropagation).toHaveBeenCalledTimes(1)
      expect(screen.queryByTestId('custom-alert-content')).toBeNull()

      await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 0))
      })

      expect(activeElement.focus).toHaveBeenCalledTimes(1)
      expect(documentMock.removeEventListener).toHaveBeenCalledWith('keydown', expect.any(Function), true)
      expect(documentMock.removeEventListener).toHaveBeenCalledWith('keyup', expect.any(Function), true)

      const onClose = jest.fn()
      await act(() => {
        ref.current?.showAlert({
          title: 'Fechar por Escape',
          message: 'Fechar diálogo.',
          buttons: [{ text: 'Continuar', action: jest.fn() }],
          onClose,
        })
      })
      const escapeEvent = {
        key: 'Escape',
        target: {},
        preventDefault: jest.fn(),
        stopPropagation: jest.fn(),
      }
      await act(() => listeners.get('keydown')?.(escapeEvent as unknown as KeyboardEvent))
      expect(escapeEvent.preventDefault).toHaveBeenCalledTimes(1)
      expect(escapeEvent.stopPropagation).toHaveBeenCalledTimes(1)
      expect(onClose).toHaveBeenCalledTimes(1)
      expect(screen.queryByTestId('custom-alert-content')).toBeNull()
    } finally {
      platform.restore()
      if (originalDocument) Object.defineProperty(globalThis, 'document', originalDocument)
      else Reflect.deleteProperty(globalThis, 'document')
      if (originalHTMLElement) Object.defineProperty(globalThis, 'HTMLElement', originalHTMLElement)
      else Reflect.deleteProperty(globalThis, 'HTMLElement')
    }
  })


  it('mantém a navegação por Tab dentro do diálogo na web', async () => {
    const platform = jest.replaceProperty(Platform, 'OS', 'web')

    try {
      const ref = createRef<CustomAlertRef>()
      const screen = await render(<CustomAlert ref={ref} />)

      await act(() => {
        ref.current?.showAlert({
          title: 'Navegação',
          message: 'Teste de foco.',
          buttons: [
            { text: 'Primeira ação', action: jest.fn() },
            { text: 'Segunda ação', action: jest.fn() },
          ],
        })
      })

      const dialog = screen.getByTestId('custom-alert-content')
      const firstAction = screen.getByRole('button', { name: 'Primeira ação' })
      const secondAction = screen.getByRole('button', { name: 'Segunda ação' })
      const cancelAction = screen.getByRole('button', { name: 'Cancelar' })

      const shiftTab = jest.fn()
      await fireEvent(firstAction, 'focus')
      await act(() => dialog.props.onKeyDown({
        nativeEvent: { key: 'Tab', shiftKey: true },
        preventDefault: shiftTab,
      }))
      expect(shiftTab).toHaveBeenCalledTimes(1)

      const tab = jest.fn()
      await fireEvent(cancelAction, 'focus')
      await act(() => dialog.props.onKeyDown({
        nativeEvent: { key: 'Tab' },
        preventDefault: tab,
      }))
      expect(tab).toHaveBeenCalledTimes(1)

      const interiorTab = jest.fn()
      await fireEvent(secondAction, 'focus')
      await act(() => dialog.props.onKeyDown({
        nativeEvent: { key: 'Tab' },
        preventDefault: interiorTab,
      }))
      expect(interiorTab).not.toHaveBeenCalled()
    } finally {
      platform.restore()
    }
  })


  it('ignora Tab no contêiner quando a plataforma não é web', async () => {
    const platform = jest.replaceProperty(Platform, 'OS', 'android')

    try {
      const ref = createRef<CustomAlertRef>()
      const screen = await render(<CustomAlert ref={ref} />)

      await act(() => {
        ref.current?.showAlert({
          title: 'Navegação nativa',
          message: 'Tab não deve ser interceptado.',
          buttons: [{ text: 'Continuar', action: jest.fn() }],
        })
      })

      const preventDefault = jest.fn()
      screen.getByTestId('custom-alert-content').props.onKeyDown({
        nativeEvent: { key: 'Tab' },
        preventDefault,
      })

      expect(preventDefault).not.toHaveBeenCalled()
    } finally {
      platform.restore()
    }
  })

  it('ignora Enter e Espaço quando os eventos web ocorrem fora do diálogo', async () => {
    const platform = jest.replaceProperty(Platform, 'OS', 'web')
    const originalDocument = Object.getOwnPropertyDescriptor(globalThis, 'document')
    const originalHTMLElement = Object.getOwnPropertyDescriptor(globalThis, 'HTMLElement')
    class MockHTMLElement {
      isConnected = true
      focus = jest.fn()
    }
    const listeners = new Map<string, (event: KeyboardEvent) => void>()
    const documentMock = {
      activeElement: new MockHTMLElement(),
      addEventListener: jest.fn((type: string, listener: (event: KeyboardEvent) => void) => {
        listeners.set(type, listener)
      }),
      removeEventListener: jest.fn(),
      querySelector: jest.fn(() => null),
    }
    Object.defineProperty(globalThis, 'HTMLElement', {
      configurable: true,
      value: MockHTMLElement,
    })
    Object.defineProperty(globalThis, 'document', {
      configurable: true,
      value: documentMock,
    })

    let unmount: (() => void) | undefined

    try {
      const ref = createRef<CustomAlertRef>()
      const action = jest.fn()
      const screen = await render(<CustomAlert ref={ref} />)
      unmount = screen.unmount

      await act(() => {
        ref.current?.showAlert({
          title: 'Evento externo',
          message: 'Não ativar a ação.',
          buttons: [{ text: 'Executar', action }],
        })
      })

      const enter = { key: 'Enter', target: {}, preventDefault: jest.fn(), stopPropagation: jest.fn() }
      const space = { key: ' ', target: {}, preventDefault: jest.fn(), stopPropagation: jest.fn() }
      await act(() => listeners.get('keydown')?.(enter as unknown as KeyboardEvent))
      await act(() => listeners.get('keyup')?.(space as unknown as KeyboardEvent))

      expect(action).not.toHaveBeenCalled()
      expect(enter.preventDefault).not.toHaveBeenCalled()
      expect(space.preventDefault).not.toHaveBeenCalled()

      await act(() => ref.current?.hideAlert())
    } finally {
      unmount?.()
      platform.restore()
      if (originalDocument) Object.defineProperty(globalThis, 'document', originalDocument)
      else Reflect.deleteProperty(globalThis, 'document')
      if (originalHTMLElement) Object.defineProperty(globalThis, 'HTMLElement', originalHTMLElement)
      else Reflect.deleteProperty(globalThis, 'HTMLElement')
    }
  })

})