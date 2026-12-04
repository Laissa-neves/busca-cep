import { describe, expect, it } from 'vitest'
import { readList, readStorage, STORAGE_KEYS, writeStorage } from '../src/lib/storage'
import { addressSchema } from '../src/schemas/address'
import { favoritesSchema, historySchema } from '../src/schemas/storage'

const address = {
  cep: '01001000',
  street: 'Praça da Sé',
  complement: 'lado ímpar',
  neighborhood: 'Sé',
  city: 'São Paulo',
  state: 'SP',
  source: 'viacep' as const,
}

describe('readStorage', () => {
  it('devolve o padrão quando a chave não existe', () => {
    expect(readStorage(STORAGE_KEYS.favorites, favoritesSchema, [])).toEqual([])
  })

  it('lê o que foi gravado e passa no schema', () => {
    writeStorage(STORAGE_KEYS.favorites, [address])
    expect(readStorage(STORAGE_KEYS.favorites, favoritesSchema, [])).toEqual([address])
  })

  it('descarta JSON corrompido', () => {
    window.localStorage.setItem(STORAGE_KEYS.favorites, '{não é json')
    expect(readStorage(STORAGE_KEYS.favorites, favoritesSchema, [])).toEqual([])
  })

  it('descarta conteúdo fora do schema', () => {
    writeStorage(STORAGE_KEYS.favorites, [{ ...address, cep: '123' }])
    expect(readStorage(STORAGE_KEYS.favorites, favoritesSchema, [])).toEqual([])

    writeStorage(STORAGE_KEYS.history, [{ ...address, searchedAt: 'ontem' }])
    expect(readStorage(STORAGE_KEYS.history, historySchema, [])).toEqual([])
  })
})

describe('readList', () => {
  it('descarta só o item inválido e mantém os outros', () => {
    writeStorage(STORAGE_KEYS.favorites, [address, { ...address, cep: '123' }, { cep: 'x' }])
    expect(readList(STORAGE_KEYS.favorites, addressSchema)).toEqual([address])
  })

  it('devolve lista vazia para JSON corrompido ou que não é lista', () => {
    window.localStorage.setItem(STORAGE_KEYS.favorites, '{não é json')
    expect(readList(STORAGE_KEYS.favorites, addressSchema)).toEqual([])

    writeStorage(STORAGE_KEYS.favorites, { cep: '01001000' })
    expect(readList(STORAGE_KEYS.favorites, addressSchema)).toEqual([])
  })
})
