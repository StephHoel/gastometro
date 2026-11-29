import React from 'react'
import { fireEvent, render } from '@testing-library/react-native'
import Calculator from '@/app/(tabs)/calculator'

jest.mock('@/components/Header', () => ({ Header: () => null }))

describe('Acessibilidade da calculadora', () => {
  it('identifica campos e ações com nomes e dicas contextuais', async () => {
    const screen = await render(<Calculator />)
    expect(screen.getByLabelText('Preço da embalagem').props.accessibilityHint).toBe('Informe o preço total da embalagem')
    expect(screen.getByLabelText('Quantidade de unidades').props.accessibilityHint).toBe('Informe quantas unidades há na embalagem')
    expect(screen.getByLabelText('Quantidade de unidades').props.accessibilityHint).toBe('Informe quantas unidades há na embalagem')
    expect(screen.getByRole('button', { name: 'Limpar campos da calculadora' }).props.accessibilityHint).toBe('Apaga os valores informados e o resultado atual')
    expect(screen.getByRole('button', { name: 'Calcular preço por unidade' }).props.accessibilityHint).toBe('Divide o preço informado pela quantidade')
  })

  it('anuncia o resultado e permite limpar os valores', async () => {
    const screen = await render(<Calculator />)
    await fireEvent.changeText(screen.getByLabelText('Preço da embalagem'), '12,00')
    await fireEvent.changeText(screen.getByLabelText('Quantidade de unidades'), '3')
    await fireEvent.press(screen.getByRole('button', { name: 'Calcular preço por unidade' }))
    expect(screen.getByText(/Preço por Unidade:/).props.accessibilityLiveRegion).toBe('polite')

    await fireEvent.press(screen.getByRole('button', { name: 'Limpar campos da calculadora' }))
    expect(screen.getByLabelText('Preço da embalagem').props.value).toBe('')
    expect(screen.getByLabelText('Quantidade de unidades').props.value).toBe('')
    expect(screen.getByText(/Preço por Unidade:/).props.accessibilityLiveRegion).toBe('polite')
  })
})
