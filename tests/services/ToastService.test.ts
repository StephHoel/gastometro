import Toast from "react-native-toast-message"
import { ToastEnum } from "@/enums/Toast"
import { ToastService } from "@/services/ToastService"

jest.mock("react-native-toast-message", () => ({
  __esModule: true,
  default: {
    show: jest.fn(),
    hide: jest.fn(),
  },
}))

const mockedToast = jest.mocked(Toast)

beforeEach(() => {
  jest.useFakeTimers()
})

afterEach(() => {
  let processedCalls = 0
  while (processedCalls < mockedToast.show.mock.calls.length) {
    mockedToast.show.mock.calls[processedCalls][0].onHide?.()
    jest.runOnlyPendingTimers()
    processedCalls += 1
  }

  mockedToast.show.mockClear()
  mockedToast.hide.mockClear()
  jest.useRealTimers()
})

describe("ToastService", () => {
  it("shows a toast with the provided options", () => {
    ToastService.show({
      type: ToastEnum.success,
      text1: "Lista salva",
      text2: "As alterações foram salvas.",
      visibilityTime: 2500,
    })

    expect(mockedToast.show).toHaveBeenCalledWith(expect.objectContaining({
      type: "success",
      text1: "Lista salva",
      text2: "As alterações foram salvas.",
      visibilityTime: 2500,
    }))
  })

  it("uses the default visibility time when none is provided", () => {
    ToastService.show({ type: ToastEnum.info, text1: "Dados atualizados" })

    expect(mockedToast.show).toHaveBeenCalledWith(expect.objectContaining({
      type: "info",
      text1: "Dados atualizados",
      visibilityTime: 4000,
    }))
  })

  it.each([
    ["success", "success"],
    ["error", "error"],
    ["info", "info"],
  ] as const)("provides the %s shortcut", (method, type) => {
    ToastService[method]("Operação concluída", "Detalhes")

    expect(mockedToast.show).toHaveBeenCalledWith(expect.objectContaining({
      type,
      text1: "Operação concluída",
      text2: "Detalhes",
      visibilityTime: 4000,
    }))
  })

  it("queues messages until the current toast is fully hidden", () => {
    ToastService.show({ type: ToastEnum.success, text1: "Primeira mensagem" })
    ToastService.show({ type: ToastEnum.info, text1: "Segunda mensagem" })

    expect(mockedToast.show).toHaveBeenCalledTimes(1)

    mockedToast.show.mock.calls[0][0].onHide?.()

    expect(mockedToast.show).toHaveBeenCalledTimes(1)

    jest.runOnlyPendingTimers()

    expect(mockedToast.show).toHaveBeenCalledTimes(2)
    expect(mockedToast.show.mock.calls[1][0]).toEqual(expect.objectContaining({
      type: "info",
      text1: "Segunda mensagem",
    }))
  })

  it("does not advance the queue twice when the current toast is dismissed repeatedly", () => {
    ToastService.show({ type: ToastEnum.success, text1: "Primeira mensagem" })
    ToastService.show({ type: ToastEnum.info, text1: "Segunda mensagem" })
    ToastService.show({ type: ToastEnum.error, text1: "Terceira mensagem" })

    ToastService.hide()
    ToastService.hide()

    expect(mockedToast.hide).toHaveBeenCalledTimes(1)
    expect(mockedToast.show).toHaveBeenCalledTimes(1)

    // A biblioteca chama onHide depois que a animação de ocultação termina.
    mockedToast.show.mock.calls[0][0].onHide?.()
    jest.runOnlyPendingTimers()

    expect(mockedToast.show).toHaveBeenCalledTimes(2)
    expect(mockedToast.show.mock.calls[1][0].text1).toBe("Segunda mensagem")
  })

  it("keeps queued messages when the visible toast is dismissed by swipe", () => {
    ToastService.show({ type: ToastEnum.success, text1: "Primeira mensagem" })
    ToastService.show({ type: ToastEnum.info, text1: "Segunda mensagem" })

    mockedToast.show.mock.calls[0][0].onHide?.()
    jest.runOnlyPendingTimers()

    expect(mockedToast.show).toHaveBeenCalledTimes(2)
    expect(mockedToast.show.mock.calls[1][0].text1).toBe("Segunda mensagem")
  })

  it("hides the current toast", () => {
    ToastService.show({ type: ToastEnum.success, text1: "Mensagem" })
    ToastService.hide()

    expect(mockedToast.hide).toHaveBeenCalledTimes(1)
  })
})
