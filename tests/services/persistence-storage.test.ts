import AsyncStorage from '@react-native-async-storage/async-storage'
import { createRecoveryAwareStorage } from '@/services/PersistenceStorage'

describe('PersistenceStorage', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('mantém escritas em fila enquanto a recuperação está bloqueada', async () => {
    const persistence = createRecoveryAwareStorage()
    persistence.blockWrites()

    await persistence.storage.setItem('gastometro', '{"state":{"products":[]}}')
    expect(AsyncStorage.setItem).not.toHaveBeenCalled()

    await persistence.allowWrites()
    expect(AsyncStorage.setItem).toHaveBeenCalledWith(
      'gastometro',
      '{"state":{"products":[]}}',
    )
  })

  it('não remove os dados originais enquanto a persistência está bloqueada', async () => {
    const persistence = createRecoveryAwareStorage()
    persistence.blockWrites()

    await persistence.storage.removeItem('gastometro')

    expect(AsyncStorage.removeItem).not.toHaveBeenCalled()
  })

  it('permite novas escritas após liberar a persistência', async () => {
    const persistence = createRecoveryAwareStorage()
    persistence.blockWrites()
    await persistence.allowWrites()
    await persistence.storage.setItem('gastometro', 'estado-atual')

    expect(AsyncStorage.setItem).toHaveBeenCalledWith('gastometro', 'estado-atual')
  })
  it('preserva o valor original lido e o entrega apenas uma vez para recuperação', async () => {
    jest.mocked(AsyncStorage.getItem).mockResolvedValueOnce('estado-original')
    const persistence = createRecoveryAwareStorage()

    await expect(persistence.storage.getItem('gastometro')).resolves.toBe('estado-original')
    expect(persistence.takeOriginalValue('gastometro')).toBe('estado-original')
    expect(persistence.takeOriginalValue('gastometro')).toBeUndefined()
  })

  it('mantém as escritas bloqueadas quando a gravação pendente falha e permite nova tentativa', async () => {
    const persistence = createRecoveryAwareStorage()
    persistence.blockWrites()
    await persistence.storage.setItem('gastometro', 'primeiro-estado')

    jest.mocked(AsyncStorage.setItem).mockRejectedValueOnce(new Error('falha temporária'))
    await expect(persistence.allowWrites()).rejects.toThrow('falha temporária')

    await persistence.storage.setItem('gastometro', 'estado-atualizado')
    await persistence.allowWrites()

    expect(AsyncStorage.setItem).toHaveBeenLastCalledWith('gastometro', 'estado-atualizado')
  })

})
