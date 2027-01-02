import { fireEvent, render } from "@testing-library/react-native"
import { ToastCard } from "@/components/ToastContainer"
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
    props: {},
  }

  it("announces the complete message as a polite live status", () => {
    const { getByLabelText } = render(<ToastCard {...baseProps} />)

    const status = getByLabelText("Lista salva. As alterações foram salvas.")

    expect(status.props.accessibilityRole).toBe("status")
    expect(status.props.accessibilityLiveRegion).toBe("polite")
  })

  it("announces errors assertively", () => {
    const { getByLabelText } = render(
      <ToastCard {...baseProps} type="error" />,
    )

    const alert = getByLabelText("Lista salva. As alterações foram salvas.")

    expect(alert.props.accessibilityRole).toBe("alert")
    expect(alert.props.accessibilityLiveRegion).toBe("assertive")
  })

  it("provides an accessible close button without moving focus", () => {
    const hide = jest.spyOn(ToastService, "hide").mockImplementation(() => {})
    const { getByRole } = render(<ToastCard {...baseProps} />)

    fireEvent.press(getByRole("button", { name: "Fechar notificação" }))

    expect(hide).toHaveBeenCalledTimes(1)
    hide.mockRestore()
  })

  it("preserves the toast press callback", () => {
    const onPress = jest.fn()
    const { getByRole } = render(<ToastCard {...baseProps} onPress={onPress} />)

    fireEvent.press(getByRole("button", {
      name: "Lista salva. As alterações foram salvas.",
    }))

    expect(onPress).toHaveBeenCalledTimes(1)
  })
})
