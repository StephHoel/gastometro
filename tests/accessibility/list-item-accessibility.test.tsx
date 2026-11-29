import React, { useState } from 'react'
import { fireEvent, render } from '@testing-library/react-native'
import { ListItem } from '@/components/List/ListItem'

describe('Acessibilidade do item da lista', () => {
  it('expõe coleta, edição e remoção com nomes contextuais e alvos acessíveis', async () => {
    const onDelete = jest.fn()
    const onEdit = jest.fn()
    function ControlledItem() {
      const [collected, setCollected] = useState(false)
      return (
        <ListItem
          product={{ id: 'product-a11y', item: 'Arroz', quantity: '2', price: '10,00', collected }}
          index={0}
          totalCount={1}
          onDelete={onDelete}
          onToggle={() => setCollected(value => !value)}
          onEdit={onEdit}
        />
      )
    }

    const screen = await render(<ControlledItem />)
    const checkbox = screen.getByRole('checkbox', { name: 'Marcar Arroz como coletado' })
    expect(checkbox.props.accessibilityState).toEqual({ checked: false })
    expect(checkbox.props.accessibilityHint).toBe('Alterna o estado de coleta deste produto')
    expect(screen.getByRole('button', { name: 'Editar Arroz' }).props.accessibilityHint).toBe('Abre o formulário de edição do produto')
    expect(screen.getByRole('button', { name: 'Remover Arroz' }).props.accessibilityHint).toBe('Remove este produto da lista')

    await fireEvent.press(checkbox)
    expect(screen.getByRole('checkbox', { name: 'Desmarcar Arroz como coletado' }).props.accessibilityState).toEqual({ checked: true })
    await fireEvent.press(screen.getByRole('button', { name: 'Editar Arroz' }))
    await fireEvent.press(screen.getByRole('button', { name: 'Remover Arroz' }))

    expect(onEdit).toHaveBeenCalledTimes(1)
    expect(onDelete).toHaveBeenCalledTimes(1)
  })
})
