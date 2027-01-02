import React, { ComponentProps } from "react"
import { View, useWindowDimensions } from "react-native"
import Toast, { ErrorToast, InfoToast, SuccessToast } from "react-native-toast-message"
import { isWeb } from '@/utils/platform'

const toastConfig = {
  success: (props: ComponentProps<typeof SuccessToast>) => (
    <View
      pointerEvents="box-none"
      style={{
        width: "100%",
        alignItems: isWeb ? "flex-end" : "center",
        paddingRight: isWeb ? 16 : 0,
      }}
    >
      <SuccessToast {...props} style={{ width: "92%", maxWidth: 420 }} />
    </View>
  ),
  error: (props: ComponentProps<typeof ErrorToast>) => (
    <View
      pointerEvents="box-none"
      style={{
        width: "100%",
        alignItems: isWeb ? "flex-end" : "center",
        paddingRight: isWeb ? 16 : 0,
      }}
    >
      <ErrorToast {...props} style={[props.style, { width: "92%", maxWidth: 420 }]} />
    </View>
  ),
  info: (props: ComponentProps<typeof InfoToast>) => (
    <View
      pointerEvents="box-none"
      style={{
        width: "100%",
        alignItems: isWeb ? "flex-end" : "center",
        paddingRight: isWeb ? 16 : 0,
      }}
    >
      <InfoToast {...props} style={[props.style, { width: "92%", maxWidth: 420 }]} />
    </View>
  ),
}

export function ToastContainer() {
  const { height } = useWindowDimensions()

  return (
    <Toast
      config={toastConfig}
      position="top"
      topOffset={isWeb ? 16 : Math.max(0, height / 2 - 30)}
    />
  )
}
