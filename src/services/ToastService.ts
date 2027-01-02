import Toast from "react-native-toast-message"
import { ToastOptions } from '@/interfaces/ToastOptions'
import { ToastEnum } from '@/enums/Toast'

const DEFAULT_VISIBILITY_TIME = 4000
const pendingToasts: ToastOptions[] = []
let isToastVisible = false

function showNext(): void {
  const nextToast = pendingToasts.shift()
  if (nextToast) present(nextToast)
}

function present(options: ToastOptions): void {
  isToastVisible = true

  Toast.show({
    ...options,
    type: options.type.toString(),
    visibilityTime: options.visibilityTime ?? DEFAULT_VISIBILITY_TIME,
    onHide: () => {
      try {
        options.onHide?.()
      } finally {
        isToastVisible = false
        showNext()
      }
    },
  })
}

export const ToastService = {
  show(options: ToastOptions): void {
    if (isToastVisible) {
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
    Toast.hide()
  },
}
