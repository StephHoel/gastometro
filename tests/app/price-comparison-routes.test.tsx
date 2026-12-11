import React from 'react'
import { fireEvent, render, waitFor } from '@testing-library/react-native'
import { useLocalSearchParams } from 'expo-router'

import AddCart from '@/app/price-comparison/cart/add'
import EditCart from '@/app/price-comparison/cart/edit/[cartId]'
import AddMarket from '@/app/price-comparison/market/add'
import EditMarket from '@/app/price-comparison/market/edit/[marketId]'
import { ROUTES } from '@/constants/routes'
import { INPUTS } from '@/constants/text/inputs'
import { usePriceComparisonStore } from '@/stores/PriceComparisonStore'
import { mockPush } from '../setup/mocks/expo-router'

describe('rotas de comparação de preços', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    ;(useLocalSearchParams as jest.Mock).mockReturnValue({})
    usePriceComparisonStore.setState({ places: [], entries: [] })
  })

  it('cria um lugar pela rota e retorna à comparação', async () => {
    const screen = await render(<AddMarket />)

    await fireEvent.changeText(screen.getByLabelText('Nome do lugar'), ' Mercado Central ')
    await fireEvent.changeText(screen.getByLabelText('Observação'), ' Unidade Centro ')
    await fireEvent.press(screen.getByRole('button', { name: INPUTS.buttons.add_place }))

    await waitFor(() => {
      expect(usePriceComparisonStore.getState().places).toEqual([
        expect.objectContaining({ name: 'Mercado Central', note: 'Unidade Centro' }),
      ])
      expect(mockPush).toHaveBeenCalledWith(ROUTES.PriceComparison.Index)
    })
  })

  it('carrega e atualiza o lugar identificado pelo parâmetro da rota', async () => {
    usePriceComparisonStore.setState({
      places: [{ id: 'place-1', name: 'Mercado Antigo', note: 'Unidade Norte' }],
      entries: [],
    })
    ;(useLocalSearchParams as jest.Mock).mockReturnValue({ marketId: 'place-1' })

    const screen = await render(<EditMarket />)

    await waitFor(() => {
      expect(screen.getByLabelText('Nome do lugar').props.value).toBe('Mercado Antigo')
      expect(screen.getByLabelText('Observação').props.value).toBe('Unidade Norte')
    })

    await fireEvent.changeText(screen.getByLabelText('Nome do lugar'), 'Mercado Atual')
    await fireEvent.press(screen.getByRole('button', { name: INPUTS.buttons.edit_place }))

    await waitFor(() => {
      expect(usePriceComparisonStore.getState().places).toEqual([
        { id: 'place-1', name: 'Mercado Atual', note: 'Unidade Norte' },
      ])
      expect(mockPush).toHaveBeenCalledWith(ROUTES.PriceComparison.Index)
    })
  })

  it('mantém a rota de edição de lugar renderizável quando o identificador não existe', async () => {
    ;(useLocalSearchParams as jest.Mock).mockReturnValue({ marketId: 'inexistente' })

    const screen = await render(<EditMarket />)

    expect(screen.getByLabelText('Nome do lugar').props.value).toBe('')
    expect(screen.getByRole('button', { name: INPUTS.buttons.edit_place })).toBeTruthy()
  })

  it('cria um item de comparação com preço associado ao lugar', async () => {
    usePriceComparisonStore.setState({
      places: [{ id: 'place-1', name: 'Mercado A' }],
      entries: [],
    })

    const screen = await render(<AddCart />)

    await fireEvent.changeText(screen.getByLabelText('Nome do item'), 'Arroz')
    await fireEvent.changeText(screen.getByLabelText('Referência de quantidade'), '1 kg')
    await fireEvent.changeText(screen.getByLabelText('Preço em Mercado A'), '12,50')
    await fireEvent.press(screen.getByRole('button', { name: INPUTS.buttons.add_item }))

    await waitFor(() => {
      expect(usePriceComparisonStore.getState().entries).toEqual([
        expect.objectContaining({
          itemName: 'Arroz',
          quantityReference: '1 kg',
          pricesByPlace: [{ placeId: 'place-1', price: '12,50' }],
        }),
      ])
      expect(mockPush).toHaveBeenCalledWith(ROUTES.PriceComparison.Index)
    })
  })

  it('carrega e atualiza o item identificado pelo parâmetro da rota', async () => {
    usePriceComparisonStore.setState({
      places: [{ id: 'place-1', name: 'Mercado A' }],
      entries: [{
        id: 'entry-1',
        itemName: 'Arroz',
        quantityReference: '1 kg',
        pricesByPlace: [{ placeId: 'place-1', price: '10,00' }],
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
      }],
    })
    ;(useLocalSearchParams as jest.Mock).mockReturnValue({ cartId: 'entry-1' })

    const screen = await render(<EditCart />)

    await waitFor(() => {
      expect(screen.getByLabelText('Nome do item').props.value).toBe('Arroz')
      expect(screen.getByLabelText('Referência de quantidade').props.value).toBe('1 kg')
      expect(screen.getByLabelText('Preço em Mercado A').props.value).toBe('10,00')
    })

    await fireEvent.changeText(screen.getByLabelText('Nome do item'), 'Arroz integral')
    await fireEvent.changeText(screen.getByLabelText('Preço em Mercado A'), '11,25')
    await fireEvent.press(screen.getByRole('button', { name: INPUTS.buttons.edit_item }))

    await waitFor(() => {
      expect(usePriceComparisonStore.getState().entries).toHaveLength(1)
      expect(usePriceComparisonStore.getState().entries[0]).toMatchObject({
        id: 'entry-1',
        itemName: 'Arroz integral',
        pricesByPlace: [{ placeId: 'place-1', price: '11,25' }],
      })
      expect(mockPush).toHaveBeenCalledWith(ROUTES.PriceComparison.Index)
    })
  })

  it('mantém a rota de edição de item renderizável quando o identificador não existe', async () => {
    ;(useLocalSearchParams as jest.Mock).mockReturnValue({ cartId: 'inexistente' })

    const screen = await render(<EditCart />)

    expect(screen.getByLabelText('Nome do item').props.value).toBe('')
    expect(screen.getByRole('button', { name: INPUTS.buttons.edit_item })).toBeTruthy()
  })
})
