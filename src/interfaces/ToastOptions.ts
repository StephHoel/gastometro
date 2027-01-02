import { ToastEnum } from '@/enums/Toast'

export interface ToastOptions {
  type: ToastEnum
  text1: string
  text2?: string
  visibilityTime?: number
  onPress?: () => void
  onHide?: () => void
}