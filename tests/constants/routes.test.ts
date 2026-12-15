import { ROUTES } from '@/constants/routes'

describe('constantes de navegação', () => {
  it('mantém os caminhos estáticos das telas principais', () => {
    expect(ROUTES.Index).toBe('/')
    expect(ROUTES.Backup).toBe('/backup')
    expect(ROUTES.List.Add).toBe('/list/add')
    expect(ROUTES.List.Index).toBe('/lists')
    expect(ROUTES.PriceComparison.Index).toBe('/price-comparison')
    expect(ROUTES.PriceComparison.Market.Add).toBe('/price-comparison/market/add')
    expect(ROUTES.PriceComparison.Cart.Add).toBe('/price-comparison/cart/add')
    expect(ROUTES.Reminder.Index).toBe('/reminders')
  })

  it('monta os caminhos dinâmicos com os identificadores corretos', () => {
    expect(ROUTES.List.Edit('list-1')).toBe('/list/edit/list-1')
    expect(ROUTES.PriceComparison.Market.Edit('market-1')).toBe('/price-comparison/market/edit/market-1')
    expect(ROUTES.PriceComparison.Cart.Edit('cart-1')).toBe('/price-comparison/cart/edit/cart-1')
    expect(ROUTES.Reminder.Id('list-1')).toBe('/reminders/list-1')
    expect(ROUTES.Reminder.New('list-1')).toBe('/reminders/list-1/new')
    expect(ROUTES.Reminder.Edit('list-1', 'reminder-1')).toBe('/reminders/list-1/edit/reminder-1')
  })
})
