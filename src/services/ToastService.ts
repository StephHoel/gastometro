import Toast from "react-native-toast-message"

export type ToastType = "success" | "error" | "info"

export interface ToastOptions {
  type: ToastType
  text1: string
  text2?: string
  visibilityTime?: number
  onPress?: () => void
}

const DEFAULT_VISIBILITY_TIME = 4000

export const ToastService = {
  show(options: ToastOptions): void {
    Toast.show({
      ...options,
      visibilityTime: options.visibilityTime ?? DEFAULT_VISIBILITY_TIME,
    })
  },

  success(text1: string, text2?: string): void {
    this.show({ type: "success", text1, text2 })
  },

  error(text1: string, text2?: string): void {
    this.show({ type: "error", text1, text2 })
  },

  info(text1: string, text2?: string): void {
    this.show({ type: "info", text1, text2 })
  },

  hide(): void {
    Toast.hide()
  },
}
