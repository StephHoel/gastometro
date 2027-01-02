import Toast from "react-native-toast-message"
import { ToastService } from "@/services/ToastService"

jest.mock("react-native-toast-message", () => ({
  __esModule: true,
  default: {
    show: jest.fn(),
    hide: jest.fn(),
  },
}))

const mockedToast = jest.mocked(Toast)

describe("ToastService", () => {
  it("shows a toast with the provided options", () => {
    ToastService.show({
      type: "success",
      text1: "Lista salva",
      text2: "As alterações foram salvas.",
      visibilityTime: 2500,
    })

    expect(mockedToast.show).toHaveBeenCalledWith({
      type: "success",
      text1: "Lista salva",
      text2: "As alterações foram salvas.",
      visibilityTime: 2500,
    })
  })

  it("uses the default visibility time when none is provided", () => {
    ToastService.show({ type: "info", text1: "Dados atualizados" })

    expect(mockedToast.show).toHaveBeenCalledWith({
      type: "info",
      text1: "Dados atualizados",
      visibilityTime: 4000,
    })
  })

  it.each([
    ["success", "success"],
    ["error", "error"],
    ["info", "info"],
  ] as const)("provides the %s shortcut", (method, type) => {
    ToastService[method]("Operação concluída", "Detalhes")

    expect(mockedToast.show).toHaveBeenCalledWith({
      type,
      text1: "Operação concluída",
      text2: "Detalhes",
      visibilityTime: 4000,
    })
  })

  it("hides the current toast", () => {
    ToastService.hide()

    expect(mockedToast.hide).toHaveBeenCalledTimes(1)
  })
})
