import React, { ComponentProps } from "react"
import { Pressable, Text, View, useWindowDimensions } from "react-native"
import Toast, { ToastConfigParams } from "react-native-toast-message"
import { ToastEnum } from "@/enums/Toast"
import { ToastOptions } from "@/interfaces/ToastOptions"
import { ToastService } from "@/services/ToastService"
import { isWeb } from "@/utils/platform"

const COLORS = {
  background: "#1e293b",
  title: "#f8fafc",
  message: "#e2e8f0",
  success: "#a3e635",
  error: "#ef4444",
  info: "#38bdf8",
  close: "#cbd5e1",
}

export function ToastCard({
  type,
  text1,
  text2,
  onPress,
}: ToastConfigParams<ToastOptions>) {
  const isError = type === ToastEnum.error
  const accessibilityText = [text1, text2].filter(Boolean).join(". ")
  const borderColor =
    type === ToastEnum.success
      ? COLORS.success
      : isError
        ? COLORS.error
        : COLORS.info

  return (
    <View
      style={{
        width: "100%",
        alignItems: isWeb ? "flex-end" : "center",
        paddingHorizontal: isWeb ? 16 : 12,
      }}
    >
      <View
        accessible
        accessibilityRole={isError ? "alert" : "status"}
        accessibilityLabel={accessibilityText}
        accessibilityLiveRegion={isError ? "assertive" : "polite"}
        importantForAccessibility="yes"
        pointerEvents="none"
        style={{ position: "absolute", width: 1, height: 1, opacity: 0, overflow: "hidden" }}
      />
      <View
        style={{
          width: "100%",
          maxWidth: 420,
          minHeight: 64,
          flexDirection: "row",
          alignItems: "center",
          borderLeftWidth: 5,
          borderLeftColor: borderColor,
          borderRadius: 8,
          backgroundColor: COLORS.background,
          paddingLeft: 16,
          paddingRight: 8,
          paddingVertical: 10,
          shadowColor: "#000",
          shadowOpacity: 0.25,
          shadowRadius: 8,
          shadowOffset: { width: 0, height: 3 },
          elevation: 5,
        }}
      >
        {!!accessibilityText && (
          <Pressable
            onPress={onPress}
            accessibilityRole="button"
            accessibilityLabel={accessibilityText}
            style={{ flex: 1, minHeight: 44, justifyContent: "center" }}
          >
            {!!text1 && (
              <Text
                accessible={false}
                style={{ color: COLORS.title, fontSize: 14, fontWeight: "700" }}
              >
                {text1}
              </Text>
            )}
            {!!text2 && (
              <Text
                accessible={false}
                style={{ color: COLORS.message, fontSize: 13, marginTop: 3 }}
              >
                {text2}
              </Text>
            )}
          </Pressable>
        )}
        <Pressable
          onPress={ToastService.hide}
          accessibilityRole="button"
          accessibilityLabel="Fechar notificação"
          hitSlop={8}
          style={{
            width: 44,
            height: 44,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Text accessible={false} style={{ color: COLORS.close, fontSize: 22 }}>
            ×
          </Text>
        </Pressable>
      </View>
    </View>
  )
}

const toastConfig = {
  success: (props: ComponentProps<typeof ToastCard>) => <ToastCard {...props} />,
  error: (props: ComponentProps<typeof ToastCard>) => <ToastCard {...props} />,
  info: (props: ComponentProps<typeof ToastCard>) => <ToastCard {...props} />,
}

export function ToastContainer() {
  const { height } = useWindowDimensions()

  return (
    <Toast
      config={toastConfig}
      position="top"
      topOffset={isWeb ? 16 : Math.max(0, height / 2 - 32)}
    />
  )
}
