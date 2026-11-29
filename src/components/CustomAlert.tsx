import { alert } from "@/constants/alert"
import { INPUTS } from '@/constants/text/inputs'
import type { ButtonProps } from "@/interfaces/ButtonProps"
import type { CustomAlertRef } from "@/interfaces/CustomAlertRef"
import React, { ForwardedRef, useEffect, useImperativeHandle, useRef, useState } from "react"
import { AccessibilityInfo, findNodeHandle, Modal, Platform, Pressable, Text, TouchableOpacity, useWindowDimensions, View } from "react-native"
import type { ShowAlertProps } from "@/interfaces/ShowAlertProps"
import { WhatsappIcon } from './Icons'
import { Row } from './Row'
import { TextWhite } from './TextWhite'

export function CustomAlert({ ref }: { ref: ForwardedRef<CustomAlertRef> }) {
  const { width } = useWindowDimensions()
  const [isVisible, setIsVisible] = useState(false)
  const [title, setTitle] = useState("")
  const [message, setMessage] = useState("")
  const [buttons, setButtons] = useState<ButtonProps[]>([])
  const [onClose, setOnClose] = useState<(() => void) | undefined>(undefined)
  const dialogRef = useRef<View>(null)
  const titleRef = useRef<any>(null)
  const actionRefs = useRef<Array<{ focus?: () => void } | null>>([])
  const focusedActionIndex = useRef(0)
  const returnFocusRef = useRef<HTMLElement | null>(null)
  const keyboardListenersRef = useRef<{
    keydown: (event: KeyboardEvent) => void
    keyup: (event: KeyboardEvent) => void
  } | null>(null)

  function closeDialogFromKeyboard(event: { preventDefault?: () => void; stopPropagation?: () => void }) {
    event.preventDefault?.()
    event.stopPropagation?.()
    internalHideAlert()
  }

  function activateAction(button: ButtonProps | undefined, event: { preventDefault?: () => void; stopPropagation?: () => void }) {
    if (!button) return

    event.preventDefault?.()
    event.stopPropagation?.()
    button.action()
    internalHideAlert()
  }

  function removeKeyboardListeners() {
    if (typeof document === 'undefined' || !keyboardListenersRef.current) return
    document.removeEventListener('keydown', keyboardListenersRef.current.keydown, true)
    document.removeEventListener('keyup', keyboardListenersRef.current.keyup, true)
    keyboardListenersRef.current = null
  }

  function bindKeyboardListeners() {
    if (typeof document === 'undefined') return
    removeKeyboardListeners()

    const isEventInsideDialog = (event: KeyboardEvent) => {
      const dialogElement = document.querySelector('[data-testid="custom-alert-content"]')
      return dialogElement !== null && dialogElement.contains(event.target as Node)
    }

    const keydown = (event: KeyboardEvent) => {
      // Escape é global enquanto o modal estiver aberto, pois o foco pode
      // permanecer temporariamente fora do portal durante a abertura.
      if (event.key === 'Escape') {
        closeDialogFromKeyboard(event)
        return
      }
      if (event.key === 'Enter' && isEventInsideDialog(event)) {
        activateFocusedAction(event)
      }
    }

    const keyup = (event: KeyboardEvent) => {
      if (event.key === ' ' && isEventInsideDialog(event)) {
        activateFocusedAction(event)
      }
    }

    keyboardListenersRef.current = { keydown, keyup }
    document.addEventListener('keydown', keydown, true)
    document.addEventListener('keyup', keyup, true)
  }

  function focusDialog() {
    if (Platform.OS === 'web') {
      bindKeyboardListeners()
      const firstAction = actionRefs.current.find(action => action !== null)
      focusedActionIndex.current = 0
      if (firstAction?.focus) firstAction.focus()
      else (dialogRef.current as unknown as { focus?: () => void } | null)?.focus?.()
      return
    }

    const node = findNodeHandle(titleRef.current)
    if (node != null) AccessibilityInfo.setAccessibilityFocus(node)
  }
  function activateFocusedAction(event: { preventDefault?: () => void; stopPropagation?: () => void }) {
    activateAction(buttons[focusedActionIndex.current], event)
  }

  function handleDialogKeyDown(event: { nativeEvent?: { key?: string; shiftKey?: boolean }; preventDefault?: () => void; stopPropagation?: () => void }) {
    if (event.nativeEvent?.key === 'Escape') {
      event.preventDefault?.()
      internalHideAlert()
      return
    }

    if (Platform.OS !== 'web' || event.nativeEvent?.key !== 'Tab') return

    const actions = actionRefs.current.filter((action): action is { focus?: () => void } => action !== null)
    if (actions.length === 0) return

    if (event.nativeEvent?.shiftKey && focusedActionIndex.current === 0) {
      event.preventDefault?.()
      actions[actions.length - 1].focus?.()
    } else if (!event.nativeEvent?.shiftKey && focusedActionIndex.current === actions.length - 1) {
      event.preventDefault?.()
      actions[0].focus?.()
    }
  }

  function handleDialogKeyDownCapture(event: { nativeEvent?: { key?: string }; preventDefault?: () => void; stopPropagation?: () => void }) {
    if (event.nativeEvent?.key === 'Escape') {
      closeDialogFromKeyboard(event)
      return
    }
    if (event.nativeEvent?.key === 'Enter') {
      activateFocusedAction(event)
    }
  }

  function handleDialogKeyUpCapture(event: { nativeEvent?: { key?: string }; preventDefault?: () => void; stopPropagation?: () => void }) {
    if (event.nativeEvent?.key === ' ') {
      activateFocusedAction(event)
    }
  }

  const alertWidth = width >= 1024 ? "50%" : "75%"

  function internalHideAlert() {
    removeKeyboardListeners()
    setIsVisible(false)
    if (Platform.OS === 'web' && returnFocusRef.current) {
      const returnTarget = returnFocusRef.current
      setTimeout(() => {
        if (returnTarget.isConnected) returnTarget.focus()
        returnFocusRef.current = null
      }, 0)
    }
    if (onClose) {
      onClose()
    }
    setOnClose(undefined)
  }

  useEffect(() => () => removeKeyboardListeners(), [])

  useImperativeHandle(ref, () => ({
    showAlert({ title, message, buttons = [], onClose }: ShowAlertProps) {
      if (Platform.OS === 'web' && typeof document !== 'undefined') {
        returnFocusRef.current = document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null
      }
      actionRefs.current = []
      const hasSingleOk =
        buttons.length === 1 && buttons[0].text === alert.share.buttons.ok

      setTitle(title)
      setMessage(message)

      setButtons(
        hasSingleOk
          ? buttons
          : [...buttons, { text: INPUTS.buttons.cancel, action: internalHideAlert }],
      )
      setOnClose(() => onClose)

      setIsVisible(true)
    },
    hideAlert: internalHideAlert,
  }))

  return (
    <Modal
      transparent
      animationType="fade"
      visible={isVisible}
      onShow={focusDialog}
      onRequestClose={internalHideAlert}
      accessibilityLabel={title}
    >
      <Pressable
        accessible={false}
        className="flex-1 justify-center items-center bg-black/30"
        onPress={internalHideAlert}
      >
        <View
          ref={dialogRef}
          accessibilityViewIsModal
          accessibilityLabel={title}
          onAccessibilityEscape={internalHideAlert}
          {...({
            onKeyDown: handleDialogKeyDown,
            onKeyDownCapture: handleDialogKeyDownCapture,
            onKeyUpCapture: handleDialogKeyUpCapture,
            tabIndex: -1,
            testID: 'custom-alert-content',
          } as any)}
          className="p-5 bg-slate-700 rounded-lg items-center"
          style={{ width: alertWidth }}
        >
          <Text ref={titleRef} accessibilityRole="header" className="text-xl font-bold mb-3" style={{ color: "#FFFFFF", backgroundColor: "#334155" }}>{title}</Text>

          {!!message && (
            <TextWhite accessibilityRole="alert" accessibilityLiveRegion="assertive" className="text-base mb-5 text-center" style={{ color: "#FFFFFF", backgroundColor: "#334155" }}>{message}</TextWhite>
          )}

          <View className="w-full flex-col px-4">
            {buttons.map((button, index) => (
              <TouchableOpacity
                key={index}
                ref={(node) => { actionRefs.current[index] = node as unknown as { focus?: () => void } | null }}
                onFocus={() => { focusedActionIndex.current = index }}
                style={{ backgroundColor: button.text === INPUTS.buttons.cancel ? "#dc2626" : "#94a3b8" }}
                accessibilityRole="button"
                accessibilityLabel={button.text}
                focusable
                className={`min-h-11 p-2 mb-2 rounded items-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-lime-300 
                  ${button.text === INPUTS.buttons.cancel
                    ? "bg-red-600"
                    : "bg-slate-400"}
                  `}
                onPress={() => {
                  button.action()
                  internalHideAlert()
                }}
              >
                {button.text === alert.share.buttons.whatsapp ? (
                  <Row className="justify-center items-center gap-1">
                    <WhatsappIcon />
                    <Text className="font-bold" style={{ color: "#000000", backgroundColor: "#94a3b8" }}>{button.text}</Text>
                  </Row>
                ) : (
                  <Text
                    className="font-bold"
                    style={{
                      color: button.text === INPUTS.buttons.cancel ? "#FFFFFF" : "#000000",
                      backgroundColor: button.text === INPUTS.buttons.cancel ? "#dc2626" : "#94a3b8",
                    }}
                  >
                    {button.text}
                  </Text>
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </Pressable>
    </Modal>
  )
}
