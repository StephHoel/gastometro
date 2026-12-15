import React from 'react'
import { fireEvent, render } from '@testing-library/react-native'
import Calculator from '@/app/(tabs)/calculator'
import { CALC } from '@/constants/text/calculator'
import { ERROR } from '@/constants/text/error'
import { AlertService } from '@/services/AlertService'
import { SetCurrency } from '@/utils/functions/MathFunctions'

describe('fluxo funcional da calculadora de mercado', () => {
  afterEach(() => {
    jest.restoreAllMocks()
  })

  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('calcula o preço por unidade com valores decimais em formato brasileiro', async () => {
    const screen = await render(<Calculator />)

    await fireEvent.changeText(screen.getByLabelText('Preço da embalagem'), '10,00')
    await fireEvent.changeText(screen.getByLabelText('Quantidade de unidades'), '4')
    await fireEvent.press(screen.getByRole('button', { name: 'Calcular preço por unidade' }))

    expect(screen.getByText(CALC.answer(SetCurrency(2.5)))).toBeTruthy()
  })

  it('informa campos obrigatórios e rejeita valores negativos', async () => {
    const alert = jest.spyOn(AlertService, 'ok').mockImplementation(() => undefined)
    const screen = await render(<Calculator />)

    await fireEvent.press(screen.getByRole('button', { name: 'Calcular preço por unidade' }))
    expect(alert).toHaveBeenLastCalledWith(ERROR.alert_title, ERROR.required_fields)

    await fireEvent.changeText(screen.getByLabelText('Preço da embalagem'), '10')
    await fireEvent.changeText(screen.getByLabelText('Quantidade de unidades'), '-2')
    await fireEvent.press(screen.getByRole('button', { name: 'Calcular preço por unidade' }))

    expect(alert).toHaveBeenLastCalledWith(ERROR.alert_title, ERROR.negative_value)
  })

  it('limpa os campos e o resultado calculado', async () => {
    const screen = await render(<Calculator />)

    await fireEvent.changeText(screen.getByLabelText('Preço da embalagem'), '10')
    await fireEvent.changeText(screen.getByLabelText('Quantidade de unidades'), '4')
    await fireEvent.press(screen.getByRole('button', { name: 'Calcular preço por unidade' }))
    expect(screen.getByText(CALC.answer(SetCurrency(2.5)))).toBeTruthy()

    await fireEvent.press(screen.getByRole('button', { name: 'Limpar campos da calculadora' }))

    expect(screen.getByLabelText('Preço da embalagem').props.value).toBe('')
    expect(screen.getByLabelText('Quantidade de unidades').props.value).toBe('')
    expect(screen.getByText(CALC.answer('R$ ??'))).toBeTruthy()
  })
})
