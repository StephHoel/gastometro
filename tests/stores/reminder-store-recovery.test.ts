import AsyncStorage from '@react-native-async-storage/async-storage'
import { PersistenceRecoveryService } from '@/services/PersistenceRecoveryService'
import { useReminderStore } from '@/stores/ReminderStore'

const tick = () => new Promise((resolve) => setTimeout(resolve, 0))

const validReminder = {
  id: 'reminder-1',
  title: 'Comprar leite',
  datetimeISO: '2099-01-01T10:00:00.000Z',
  enabled: true,
  listId: 'list-1',
  createdAt: '2098-01-01T10:00:00.000Z',
  updatedAt: '2098-01-01T10:00:00.000Z',
}

describe('recuperação e mesclagem do ReminderStore', () => {
  afterEach(() => {
    jest.restoreAllMocks()
  })

  beforeEach(async () => {
    jest.clearAllMocks()
    PersistenceRecoveryService.dismiss()
    useReminderStore.setState({ reminders: [] })
    await AsyncStorage.clear()
  })

  it('recupera uma coleção malformada após preservar o conteúdo original', async () => {
    const persisted = { reminders: 'inválido' }
    const migrate = useReminderStore.persist.getOptions().migrate
    expect(migrate).toBeDefined()

    const recovered = await migrate!(persisted, 3)

    expect(recovered.reminders).toEqual([])
    expect(AsyncStorage.setItem).toHaveBeenCalledWith(
      'gastometro-recovery-reminders',
      JSON.stringify(persisted),
    )
    expect(PersistenceRecoveryService.getMessage()).toContain('conteúdo original foi preservado')
  })

  it('rejeita versões futuras depois de preservar os dados persistidos', async () => {
    const persisted = { reminders: [validReminder] }
    const migrate = useReminderStore.persist.getOptions().migrate
    expect(migrate).toBeDefined()

    await expect(migrate!(persisted, 4)).rejects.toThrow('Versão de dados dos lembretes não suportada: 4')

    expect(AsyncStorage.setItem).toHaveBeenCalledWith(
      'gastometro-recovery-reminders',
      JSON.stringify(persisted),
    )
    expect(PersistenceRecoveryService.getMessage()).toContain('versão dos lembretes não é compatível')
  })

  it('mescla o estado atual quando não há conteúdo persistido', async () => {
    const merge = useReminderStore.persist.getOptions().merge
    const current = useReminderStore.getState()
    expect(merge).toBeDefined()

    expect(merge!(undefined, current)).toBe(current)
    await tick()
  })

  it('mescla lembretes válidos sem acionar recuperação', async () => {
    const merge = useReminderStore.persist.getOptions().merge
    const current = useReminderStore.getState()
    expect(merge).toBeDefined()

    const merged = merge!({ reminders: [validReminder] }, current)

    expect(merged.reminders).toEqual([validReminder])
    expect(AsyncStorage.setItem).not.toHaveBeenCalledWith(
      'gastometro-recovery-reminders',
      expect.any(String),
    )
    await tick()
  })

  it('preserva dados quando a mesclagem repara registros com campos desconhecidos', async () => {
    const merge = useReminderStore.persist.getOptions().merge
    const current = useReminderStore.getState()
    const persisted = {
      reminders: [{ ...validReminder, unexpected: 'campo legado' }],
    }
    expect(merge).toBeDefined()

    const merged = merge!(persisted, current)
    await tick()

    expect(merged.reminders).toEqual([validReminder])
    expect(AsyncStorage.setItem).toHaveBeenCalledWith(
      'gastometro-recovery-reminders',
      JSON.stringify(persisted),
    )
    expect(PersistenceRecoveryService.getMessage()).toContain('ajustados para continuar funcionando')
  })

  it('propaga erro de hidratação quando a coleção persistida é inválida', async () => {
    const merge = useReminderStore.persist.getOptions().merge
    const current = useReminderStore.getState()
    const persisted = { reminders: null }
    expect(merge).toBeDefined()

    expect(() => merge!(persisted, current)).toThrow('A coleção persistida de lembretes está malformada.')
    await tick()

    expect(AsyncStorage.setItem).toHaveBeenCalledWith(
      'gastometro-recovery-reminders',
      JSON.stringify(persisted),
    )
    expect(PersistenceRecoveryService.getMessage()).toContain('conteúdo original foi preservado')
  })

  it('mantém a persistência protegida quando não consegue criar cópia de recuperação', async () => {
    const merge = useReminderStore.persist.getOptions().merge
    const current = useReminderStore.getState()
    const persisted = {
      reminders: [{ ...validReminder, unexpected: 'campo legado' }],
    }
    jest.mocked(AsyncStorage.setItem).mockRejectedValueOnce(new Error('armazenamento indisponível'))
    const errorLog = jest.spyOn(console, 'error').mockImplementation(() => undefined)
    expect(merge).toBeDefined()

    merge!(persisted, current)
    await tick()

    expect(PersistenceRecoveryService.getMessage()).toContain('cópia de recuperação falhou')
    expect(errorLog).toHaveBeenCalledWith(
      'Falha ao preservar dados do lembretes:',
      expect.any(Error),
    )
  })

  it('informa falha de preservação durante migração e não sobrescreve os dados', async () => {
    jest.mocked(AsyncStorage.setItem).mockRejectedValueOnce(new Error('armazenamento indisponível'))
    const errorLog = jest.spyOn(console, 'error').mockImplementation(() => undefined)
    const migrate = useReminderStore.persist.getOptions().migrate
    expect(migrate).toBeDefined()

    await expect(migrate!({ reminders: null }, 3)).rejects.toThrow(
      'A coleção persistida de lembretes está malformada.',
    )

    expect(PersistenceRecoveryService.getMessage()).toContain('não foi possível validar nem preservar')
    expect(errorLog).toHaveBeenCalledWith('Falha ao migrar os lembretes:', expect.any(Error))
  })
})
