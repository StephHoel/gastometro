import React from 'react'
import { fireEvent, render } from '@testing-library/react-native'
import { AlertService } from '@/services/AlertService'
import PriceComparison from '@/app/(tabs)/price-comparison'
import { usePriceComparisonStore } from '@/stores/PriceComparisonStore'

jest.mock('expo-router', () => ({
  useRouter: () => ({ push: jest.fn() }),
  useFocusEffect: jest.fn(),
  useLocalSearchParams: () => ({}),
}))

jest.mock('@/services/AlertService', () => ({ AlertService: { remove: jest.fn() } }))

describe('Acessibilidade da comparação de preços', () => {
  beforeEach(() => {
    usePriceComparisonStore.setState({
      places: [{ id: 'market-a11y', name: 'Mercado Central' }],
      entries: [{
        id: 'entry-a11y',
        itemName: 'Arroz',
        quantityReference: '1 kg',
        pricesByPlace: [{ placeId: 'market-a11y', price: '8,00' }],
        createdAt: '',
        updatedAt: '',
      }],
    })
  })

  it('expõe cabeçalhos e ações com contexto do lugar e do item', async () => {
    const screen = await render(<PriceComparison />)

    expect(screen.getByRole('header', { name: 'Lugares Cadastrados' })).toBeTruthy()
    expect(screen.getByRole('header', { name: 'Itens para Comparar' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Editar lugar Mercado Central' }).props.accessibilityHint).toBe(
      'Abre o formulário de edição do lugar',
    )
    expect(screen.getByRole('button', { name: 'Remover lugar Mercado Central' }).props.accessibilityHint).toBe(
      'Remove este lugar e os preços associados',
    )
    expect(screen.getByRole('button', { name: 'Editar comparação de Arroz' }).props.accessibilityHint).toBe(
      'Abre o formulário para editar os preços deste item',
    )
    expect(screen.getByRole('button', { name: 'Remover comparação de Arroz' }).props.accessibilityHint).toBe(
      'Remove este item e seus preços associados',
    )
  })
  it('comunica a ordenação atual e a nova ação após alternar o critério', async () => {
    usePriceComparisonStore.setState({
      places: [{ id: 'market-a11y', name: 'Mercado Central' }],
      entries: [
        { id: 'entry-z', itemName: 'Feijão', quantityReference: '1 kg', pricesByPlace: [{ placeId: 'market-a11y', price: '9,00' }], createdAt: '', updatedAt: '' },
        { id: 'entry-a', itemName: 'Arroz', quantityReference: '1 kg', pricesByPlace: [{ placeId: 'market-a11y', price: '8,00' }], createdAt: '', updatedAt: '' },
      ],
    })
    const screen = await render(<PriceComparison />)
    const sort = screen.getByRole('button', { name: 'Ordenar itens por nome' })
    expect(sort.props.accessibilityHint).toContain('Ordenação atual: menor preço')

    await fireEvent.press(sort)

    const sorted = screen.getByRole('button', { name: 'Ordenar itens por menor preço' })
    expect(sorted.props.accessibilityHint).toContain('Ordenação atual: nome')
  })

  it('mantém o contexto acessível das ações de edição e remoção', async () => {
    const screen = await render(<PriceComparison />)
    const edit = screen.getByRole('button', { name: 'Editar comparação de Arroz' })
    const remove = screen.getByRole('button', { name: 'Remover comparação de Arroz' })

    expect(edit.props.accessibilityHint).toBe('Abre o formulário para editar os preços deste item')
    expect(remove.props.accessibilityHint).toBe('Remove este item e seus preços associados')
    await fireEvent.press(remove)
    expect(AlertService.remove).toHaveBeenCalledWith(expect.any(Function), 'Arroz')
  })

  it('comunica e alterna a ordenação da cesta completa', async () => {
    const screen = await render(<PriceComparison />)
    const sort = screen.getByRole('button', { name: 'Ordenar cesta por nome' })

    expect(sort.props.accessibilityHint).toBe('Ordenação atual: menor total. Ative para alternar.')
    await fireEvent.press(sort)

    const sorted = screen.getByRole('button', { name: 'Ordenar cesta por menor total' })
    expect(sorted.props.accessibilityHint).toBe('Ordenação atual: nome. Ative para alternar.')
  })

})
