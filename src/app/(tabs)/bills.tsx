import { Card } from '@/components/Card'
import { CustomButton as Button } from '@/components/Button'
import { CheckboxIcon, TrashIcon } from '@/components/Icons'
import { Page } from '@/components/Page'
import { Row } from '@/components/Row'
import { TextWhite } from '@/components/TextWhite'
import { COLORS } from '@/constants/color'
import { SIZE } from '@/constants/size'
import type { CustomAlertRef } from '@/interfaces/CustomAlertRef'
import type { BillProps } from '@/interfaces/BillProps'
import { AlertService } from '@/services/AlertService'
import { formatBillAmount, isBillOverdue, validateBill } from '@/services/BillService'
import { useBillStore } from '@/stores/BillStore'
import { ParseToFloat, SetCurrency } from '@/utils/functions/MathFunctions'
import React, { useRef, useState } from 'react'
import { Platform, ScrollView, TextInput, TouchableOpacity, View } from 'react-native'
import { useInitAlert } from '@/hooks/useInitAlert'

export default function Bills() {
  const alertRef = useRef<CustomAlertRef>(null)
  useInitAlert(alertRef)

  const bills = useBillStore((state) => state.bills)
  const addBill = useBillStore((state) => state.addBill)
  const updateBill = useBillStore((state) => state.updateBill)
  const setPaid = useBillStore((state) => state.setPaid)
  const removeBill = useBillStore((state) => state.removeBill)

  const [title, setTitle] = useState('')
  const [amount, setAmount] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)

  const pendingTotal = bills
    .filter((bill) => !bill.paid)
    .reduce((total, bill) => total + ParseToFloat(bill.amount), 0)
  const paidTotal = bills
    .filter((bill) => bill.paid)
    .reduce((total, bill) => total + ParseToFloat(bill.amount), 0)

  function resetForm() {
    setTitle('')
    setAmount('')
    setDueDate('')
    setEditingId(null)
  }

  function saveBill() {
    const error = validateBill(title, amount, dueDate)
    if (error) {
      AlertService.ok('Conta inválida', error)
      return
    }

    const payload = {
      title: title.trim(),
      amount: ParseToFloat(amount).toString(),
      dueDate: dueDate || undefined,
    }

    if (editingId) updateBill(editingId, payload)
    else addBill(payload)

    resetForm()
  }

  function editBill(bill: BillProps) {
    setEditingId(bill.id)
    setTitle(bill.title)
    setAmount(bill.amount.replace('.', ','))
    setDueDate(bill.dueDate ?? '')
  }

  function renderPaymentControl(bill: BillProps) {
    const accessibilityLabel = bill.paid
      ? `Marcar conta ${bill.title} como pendente`
      : `Marcar conta ${bill.title} como paga`

    if (Platform.OS === 'web') {
      return React.createElement('button', {
        type: 'button',
        role: 'checkbox',
        'aria-label': accessibilityLabel,
        'aria-checked': bill.paid,
        'aria-description': 'Alterna o status de pagamento desta conta',
        onClick: () => setPaid(bill.id, !bill.paid),
        className: 'min-w-11 min-h-11 items-center justify-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-lime-400',
        style: {
          minWidth: 44,
          minHeight: 44,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 0,
          border: 0,
          background: 'transparent',
          cursor: 'pointer',
        },
      }, <CheckboxIcon checked={bill.paid} size={SIZE.iconActions} />)
    }

    return (
      <TouchableOpacity
        onPress={() => setPaid(bill.id, !bill.paid)}
        accessibilityRole="checkbox"
        accessibilityLabel={accessibilityLabel}
        accessibilityHint="Alterna o status de pagamento desta conta"
        accessibilityState={{ checked: bill.paid }}
        className="min-w-11 min-h-11 items-center justify-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-lime-400"
      >
        <CheckboxIcon checked={bill.paid} size={SIZE.iconActions} />
      </TouchableOpacity>
    )
  }

  function confirmRemove(bill: BillProps) {
    alertRef.current?.showAlert({
      title: 'Remover conta',
      message: `Deseja remover "${bill.title}"?`,
      buttons: [
        {
          text: 'Remover',
          action: () => removeBill(bill.id),
        },
      ],
    })
  }

  function renderInput(
    label: string,
    placeholder: string,
    value: string,
    onChangeText: (value: string) => void,
    accessibilityLabel: string,
    keyboardType: 'default' | 'decimal-pad' = 'default',
    maxLength?: number,
  ) {
    return (
      <View className="gap-1">
        <TextWhite className="text-sm text-slate-300">{label}</TextWhite>
        <Card className="px-3 py-1 border-slate-900">
          <TextInput
            className="py-2 text-base text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-lime-400"
            placeholder={placeholder}
            placeholderTextColor={COLORS.inactive}
            value={value}
            onChangeText={onChangeText}
            accessibilityLabel={accessibilityLabel}
            accessibilityHint={label === 'Vencimento (opcional)' ? 'Informe a data no formato ano, mês e dia' : `Informe ${label.toLocaleLowerCase()}`}
            keyboardType={keyboardType}
            maxLength={maxLength}
          />
        </Card>
      </View>
    )
  }

  return (
    <Page alertRef={alertRef}>
      <ScrollView
        accessibilityLabel="Conteúdo de contas a pagar"
        focusable
        className="flex-1"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: 32 }}
      >
        <View className="px-4 pt-4">
          <Row className="gap-3">
            <Card className="flex-1 p-3 border-0 items-center justify-center">
              <TextWhite className="text-xs text-slate-400">Total pendente</TextWhite>
              <TextWhite className="mt-1 text-lg font-bold text-lime-400">
                {SetCurrency(pendingTotal)}
              </TextWhite>
            </Card>
            
            <Card className="flex-1 p-3 border-0 items-center justify-center">
              <TextWhite className="text-xs text-slate-400">Total pago</TextWhite>
              <TextWhite className="mt-1 text-lg font-bold">
                {SetCurrency(paidTotal)}
              </TextWhite>
            </Card>
          </Row>
        </View>
        
        <View className="border-b border-slate-700 w-[95%] mx-auto"/>

        <View className="px-4 pt-5 gap-3">
          <TextWhite accessibilityRole="header" className="text-2xl font-bold">
            {editingId ? 'Editar conta' : 'Nova conta'}
          </TextWhite>

          <Card className="p-4 gap-2 border-0 bg-slate-800">
          {renderInput(
            'Nome da conta',
            'Ex.: Energia elétrica',
            title,
            setTitle,
            'Nome da conta',
            'default',
            100,
          )}
          {renderInput(
            'Valor',
            'Ex.: 125,90',
            amount,
            (value) => setAmount(value.replace(/[^0-9.,-]/g, '')),
            'Valor da conta',
            'decimal-pad',
          )}
          {renderInput(
            'Vencimento (opcional)',
            'AAAA-MM-DD',
            dueDate,
            (value) => setDueDate(value.replace(/[^0-9-]/g, '').slice(0, 10)),
            'Data de vencimento',
            'default',
            10,
          )}
          </Card>

          <View className="flex-1 flex-row gap-2">
            {editingId && (
              <Button type="Normal" onPress={resetForm} accessibilityLabel="Cancelar edição da conta" className="mx-0 flex-1">
                <Button.Text className="text-xl">Cancelar edição</Button.Text>
              </Button>
            )}

            <Button onPress={saveBill} accessibilityLabel={editingId ? `Salvar alterações da conta ${title}` : "Adicionar conta"} accessibilityHint="Valida e salva os dados da conta" className="mx-0 flex-1">
              <Button.Text className="text-xl">
                {editingId ? 'Salvar alterações' : 'Adicionar conta'}
              </Button.Text>
            </Button>
          </View>
        </View>

        <View className="px-4 pt-6">
          <Row className="items-center justify-between mb-3">
            <TextWhite accessibilityRole="header" className="text-lg font-bold">Suas contas</TextWhite>
            <TextWhite className="text-xs text-slate-400">
              {bills.length} {bills.length === 1 ? 'conta' : 'contas'}
            </TextWhite>
          </Row>

          {bills.length === 0 ? (
            <Card className="p-5 items-center">
              <TextWhite className="text-center text-slate-400">
                Nenhuma conta cadastrada.
              </TextWhite>
            </Card>
          ) : (
            bills.map((bill) => {
              const overdue = isBillOverdue(bill)
              const secondaryTextClass = bill.paid
                ? 'text-slate-300 line-through'
                : 'text-slate-300'

              return (
                <Card
                  key={bill.id}
                  className={`mb-3 p-3 ${overdue ? 'border-red-600 bg-red-950/30' : ''}`}
                >
                  <Row className="gap-2 items-center">
                    <TouchableOpacity
                      onPress={() => confirmRemove(bill)}
                      accessibilityRole="button"
                      accessibilityLabel={`Remover conta ${bill.title}`}
                      accessibilityHint="Abre a confirmação para remover esta conta"
                      className="min-w-11 min-h-11 items-center justify-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-lime-400"
                    >
                      <TrashIcon size={SIZE.iconActions} />
                    </TouchableOpacity>

                    {renderPaymentControl(bill)}

                    <TouchableOpacity
                      onPress={() => editBill(bill)}
                      accessibilityRole="button"
                      accessibilityLabel={`Editar conta ${bill.title}`}
                      accessibilityHint="Abre o formulário para alterar esta conta"
                      className="min-h-11 flex-1 gap-1 justify-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-lime-400"
                    >
                      <TextWhite className={`font-bold ${bill.paid ? 'text-slate-300 line-through' : ''}`}>
                        {bill.title}
                      </TextWhite>
                      <TextWhite className={`text-sm ${secondaryTextClass}`}>
                        {formatBillAmount(bill.amount)}
                        {bill.paid ? ' · Paga' : ''}
                      </TextWhite>
                      {bill.dueDate && (
                        <TextWhite className={`text-xs ${overdue ? 'text-red-400' : secondaryTextClass}`}>
                          Vencimento: {bill.dueDate.split('-').reverse().join('/')}
                          {overdue ? ' · Vencida' : ''}
                        </TextWhite>
                      )}
                    </TouchableOpacity>
                  </Row>
                </Card>
              )
            })
          )}
        </View>
      </ScrollView>
    </Page>
  )
}
