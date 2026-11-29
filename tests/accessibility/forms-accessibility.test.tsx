import React from 'react'
import { Text } from 'react-native'
import { waitFor } from '@testing-library/react-native'
import { Form } from '@/components/Form'
import { useCartStore } from '@/stores/CartStore'
import { fireEvent, render } from '@testing-library/react-native'
import { useForm } from 'react-hook-form'
import { CustomInput } from '@/components/CustomInput'
import { NameField } from '@/enums/NameField'

const mockSubmit = jest.fn()

interface FormValues {
  title: string
  amount: string
}

function AccessibleForm() {
  const { control } = useForm<FormValues>({
    defaultValues: { title: '', amount: '' },
  })

  return (
    <>
      <CustomInput
        control={control}
        name="title"
        nameField={NameField.Title}
        placeholder="Nome da conta"
        accessibilityLabel="Nome da conta"
        accessibilityHint="Informe um nome que identifique a conta"
        returnKeyType="next"
        onSubmit={mockSubmit}
      />
      <CustomInput
        control={control}
        name="amount"
        nameField={NameField.Price}
        placeholder="0,00"
        accessibilityLabel="Valor da conta"
        accessibilityHint="Informe o valor total da conta"
        keyboardType="decimal-pad"
        returnKeyType="done"
        onSubmit={jest.fn()}
      />
    </>
  )
}

describe('Acessibilidade dos formulários', () => {
  beforeEach(() => mockSubmit.mockClear())
  it('expõe nomes e instruções contextuais em todos os campos', async () => {
    const screen = await render(<AccessibleForm />)

    expect(screen.getByLabelText('Nome da conta').props.accessibilityHint).toBe(
      'Informe um nome que identifique a conta',
    )
    expect(screen.getByLabelText('Valor da conta').props.accessibilityHint).toBe(
      'Informe o valor total da conta',
    )
    expect(screen.getByLabelText('Nome da conta').props.importantForAccessibility).toBe('yes')
    expect(screen.getByLabelText('Valor da conta').props.importantForAccessibility).toBe('yes')
  })

  it('mantém os campos identificáveis durante a edição dos valores', async () => {
    const screen = await render(<AccessibleForm />)
    const title = screen.getByLabelText('Nome da conta')
    const amount = screen.getByLabelText('Valor da conta')

    await fireEvent.changeText(title, 'Internet')
    await fireEvent.changeText(amount, '89,90')

    expect(screen.getByLabelText('Nome da conta').props.value).toBe('Internet')
    expect(screen.getByLabelText('Valor da conta').props.value).toBe('89.90')
  })

  it('encaminha a ação de teclado do campo para o formulário', async () => {
    const screen = await render(<AccessibleForm />)
    const title = screen.getByLabelText('Nome da conta')

    fireEvent(title, 'submitEditing')

    expect(mockSubmit).toHaveBeenCalledTimes(1)
  })

  it('usa rótulo acessível padrão quando o formulário não fornece contexto específico', async () => {
    function DefaultLabelForm() {
      const { control } = useForm<{ title: string }>({ defaultValues: { title: '' } })
      return (
        <CustomInput
          control={control}
          name="title"
          nameField={NameField.Title}
          placeholder="Título do lembrete"
          returnKeyType="done"
          onSubmit={jest.fn()}
        />
      )
    }

    const screen = await render(<DefaultLabelForm />)
    expect(screen.getByLabelText(String(NameField.Title)).props.accessibilityHint).toBe(
      'Título do lembrete',
    )
  })
})


jest.mock('expo-router', () => ({
  useRouter: () => ({ push: jest.fn() }),
  useFocusEffect: jest.fn(),
}))

describe('Acessibilidade da validação real do formulário de produtos', () => {
  beforeEach(() => {
    useCartStore.setState({
      lists: [{
        id: 'a11y-list',
        name: 'Compras',
        products: [{ id: 'existing-product', item: 'Arroz', quantity: '1', price: '10', collected: false }],
      }],
      activeListId: 'a11y-list',
      products: [{ id: 'existing-product', item: 'Arroz', quantity: '1', price: '10', collected: false }],
    })
  })

  async function renderProductForm() {
    return render(
      <Form buttonTitle="Adicionar produto">
        <Text>+</Text>
      </Form>,
    )
  }

  it('anuncia campos obrigatórios inválidos e permite recuperar após corrigir o nome', async () => {
    const screen = await renderProductForm()
    const item = screen.getByLabelText('Item')

    expect(item.props.accessibilityHint).toBe('Item')
    await fireEvent.press(screen.getByRole('button', { name: 'Adicionar produto à lista' }))

    const error = await screen.findByRole('alert')
    expect(error.props.accessibilityLiveRegion).toBe('assertive')
    expect(error.props.children).toBeTruthy()
    expect(useCartStore.getState().products).toHaveLength(1)

    await fireEvent.press(screen.getByRole('button', { name: 'OK' }))
    await fireEvent.changeText(screen.getByLabelText('Item'), 'Feijão')
    await fireEvent.changeText(screen.getByLabelText('Quantidade'), '2')
    await fireEvent.changeText(screen.getByLabelText('Preço'), '8,90')
    await fireEvent.press(screen.getByRole('button', { name: 'Adicionar produto à lista' }))

    await waitFor(() => {
      expect(useCartStore.getState().products).toHaveLength(2)
      expect(useCartStore.getState().products.some(product => product.item === 'Feijão')).toBe(true)
    })
  })

  it('anuncia valor negativo e não persiste o produto inválido', async () => {
    const screen = await renderProductForm()
    await fireEvent.changeText(screen.getByLabelText('Item'), 'Café')
    await fireEvent.changeText(screen.getByLabelText('Quantidade'), '-1')
    await fireEvent.changeText(screen.getByLabelText('Preço'), '12')
    await fireEvent.press(screen.getByRole('button', { name: 'Adicionar produto à lista' }))

    const error = await screen.findByRole('alert')
    expect(error.props.accessibilityLiveRegion).toBe('assertive')
    expect(useCartStore.getState().products).toHaveLength(1)
    expect(useCartStore.getState().products.some(product => product.item === 'Café')).toBe(false)
    await fireEvent.press(screen.getByRole('button', { name: 'OK' }))
    expect(screen.getByLabelText('Quantidade')).toBeTruthy()
  })

  it('anuncia duplicidade e preserva a lista sem duplicar o produto', async () => {
    const screen = await renderProductForm()
    await fireEvent.changeText(screen.getByLabelText('Item'), 'Arroz')
    await fireEvent.changeText(screen.getByLabelText('Quantidade'), '3')
    await fireEvent.changeText(screen.getByLabelText('Preço'), '11')
    await fireEvent.press(screen.getByRole('button', { name: 'Adicionar produto à lista' }))

    const error = await screen.findByRole('alert')
    expect(error.props.accessibilityLiveRegion).toBe('assertive')
    expect(useCartStore.getState().products).toHaveLength(1)
    expect(useCartStore.getState().products[0].item).toBe('Arroz')
  })
})
