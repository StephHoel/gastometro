import React from "react"
import { fireEvent, render } from "@testing-library/react-native"
import { ToastCard } from "@/components/ToastContainer"
import { ToastEnum } from "@/enums/Toast"
import { ToastService } from "@/services/ToastService"

describe("ToastCard", () => {
  const baseProps = {
    position: "top" as const,
    type: "success",
    isVisible: true,
    visibilityTime: 4000,
    text1: "Lista salva",
    text2: "As alterações foram salvas.",
    show: jest.fn(),
    hide: jest.fn(),
    onPress: jest.fn(),
    props: {
      type: ToastEnum.success,
      text1: "Lista salva",
    },
  }

  it("announces the complete message as a polite live status", async () => {
    const { getByRole } = await render(<ToastCard {...baseProps} />)

    const status = getByRole("status")

    expect(status.props.accessibilityLabel).toBe(
      "Lista salva. As alterações foram salvas.",
    )
    expect(status.props.accessibilityLiveRegion).toBe("polite")
  })

  it("announces errors assertively", async () => {
    const { getByRole } = await render(
      <ToastCard {...baseProps} type="error" />,
    )

    const alert = getByRole("alert")

    expect(alert.props.accessibilityLabel).toBe(
      "Lista salva. As alterações foram salvas.",
    )
    expect(alert.props.accessibilityLiveRegion).toBe("assertive")
  })

  it("provides an accessible close button without moving focus", async () => {
    const hide = jest.spyOn(ToastService, "hide").mockImplementation(() => {})
    const { getByRole } = await render(<ToastCard {...baseProps} />)

    await fireEvent.press(getByRole("button", { name: "Fechar notificação" }))

    expect(hide).toHaveBeenCalledTimes(1)
    hide.mockRestore()
  })

  it("does not render an unnamed action when the toast has no message", async () => {
    const { queryByRole } = await render(
      <ToastCard {...baseProps} text1="" text2="" />,
    )

    expect(
      queryByRole("button", {
        name: "",
      }),
    ).toBeNull()
  })

  it("preserves the toast press callback", async () => {
    const onPress = jest.fn()
    const { getByRole } = await render(
      <ToastCard {...baseProps} onPress={onPress} />,
    )

    await fireEvent.press(
      getByRole("button", {
        name: "Lista salva. As alterações foram salvas.",
      }),
    )

    expect(onPress).toHaveBeenCalledTimes(1)
  })

  it("uses the app dark theme and readable text colors", async () => {
    const { getByText } = await render(<ToastCard {...baseProps} />)

    const title = getByText("Lista salva")
    const message = getByText("As alterações foram salvas.")
    const cardStyle = title.parent?.parent?.props.style

    expect(cardStyle).toEqual(
      expect.objectContaining({
        backgroundColor: "#1e293b",
        borderLeftColor: "#a3e635",
      }),
    )
    expect(title.props.style).toEqual(
      expect.objectContaining({ color: "#f8fafc" }),
    )
    expect(message.props.style).toEqual(
      expect.objectContaining({ color: "#e2e8f0" }),
    )
  })

  it.each([
    ["success", "#a3e635"],
    ["error", "#ef4444"],
    ["info", "#38bdf8"],
  ])(
    "keeps the %s toast type visually differentiated",
    async (type, borderColor) => {
      const { getByText } = await render(
        <ToastCard {...baseProps} type={type} />,
      )

      const cardStyle = getByText("Lista salva").parent?.parent?.props.style

      expect(cardStyle).toEqual(
        expect.objectContaining({ borderLeftColor: borderColor }),
      )
    },
  )
})
