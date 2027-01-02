import Toast from "react-native-toast-message"
import { ToastEnum } from "@/enums/Toast"
import { ToastOptions } from "@/interfaces/ToastOptions"

const DEFAULT_VISIBILITY_TIME = 4000
const pendingToasts: ToastOptions[] = []
let isToastVisible = false
let isToastClosing = false
let finishCurrentToast: (() => void) | undefined

function showNext(): void {
  if (isToastVisible || isToastClosing) return

  const nextToast = pendingToasts.shift()
  if (nextToast) present(nextToast)
}

function present(options: ToastOptions): void {
  isToastVisible = true
  isToastClosing = false

  let didFinish = false
  const finish = (): void => {
    if (didFinish) return
    didFinish = true
    isToastClosing = true

    // Aguarda o React aplicar o estado oculto antes de apresentar o próximo toast.
    setTimeout(() => {
      if (finishCurrentToast !== finish) return
      isToastVisible = false
      isToastClosing = false
      finishCurrentToast = undefined
      showNext()
    }, 0)
  }

  finishCurrentToast = finish

  Toast.show({
    ...options,
    type: options.type,
    visibilityTime: options.visibilityTime ?? DEFAULT_VISIBILITY_TIME,
    onHide: () => {
      try {
        options.onHide?.()
      } finally {
        finish()
      }
    },
  })
}

export const ToastService = {
  show(options: ToastOptions): void {
    if (isToastVisible || isToastClosing) {
      pendingToasts.push(options)
      return
    }

    present(options)
  },

  success(text1: string, text2?: string): void {
    ToastService.show({ type: ToastEnum.success, text1, text2 })
  },

  error(text1: string, text2?: string): void {
    ToastService.show({ type: ToastEnum.error, text1, text2 })
  },

  info(text1: string, text2?: string): void {
    ToastService.show({ type: ToastEnum.info, text1, text2 })
  },

  hide(): void {
    if (!isToastVisible || isToastClosing) return
    isToastClosing = true
    Toast.hide()
  },
}
