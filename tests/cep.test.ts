import { describe, expect, it } from 'vitest'
import { isCompleteCep, maskCep, onlyDigits } from '../src/lib/cep'
import { cepSearchSchema } from '../src/schemas/cepSearch'

describe('maskCep', () => {
  it('não coloca hífen até o quinto dígito', () => {
    expect(maskCep('')).toBe('')
    expect(maskCep('0100')).toBe('0100')
    expect(maskCep('01001')).toBe('01001')
  })

  it('coloca o hífen depois do quinto dígito', () => {
    expect(maskCep('010010')).toBe('01001-0')
    expect(maskCep('01001000')).toBe('01001-000')
  })

  it('ignora letras, espaços e pontuação', () => {
    expect(maskCep('01.001-000')).toBe('01001-000')
    expect(maskCep(' 01001 abc 000 ')).toBe('01001-000')
  })

  it('corta o que passar de 8 dígitos', () => {
    expect(maskCep('010010009999')).toBe('01001-000')
  })

  it('mantém o valor já mascarado', () => {
    expect(maskCep('01001-000')).toBe('01001-000')
  })
})

describe('onlyDigits e isCompleteCep', () => {
  it('extrai os dígitos', () => {
    expect(onlyDigits('01001-000')).toBe('01001000')
  })

  it('reconhece o CEP completo com ou sem máscara', () => {
    expect(isCompleteCep('01001-000')).toBe(true)
    expect(isCompleteCep('01001000')).toBe(true)
    expect(isCompleteCep('01001-00')).toBe(false)
  })
})

describe('cepSearchSchema', () => {
  it('aceita CEP com e sem hífen', () => {
    expect(cepSearchSchema.safeParse({ cep: '01001-000' }).success).toBe(true)
    expect(cepSearchSchema.safeParse({ cep: '01001000' }).success).toBe(true)
  })

  it('pede o CEP quando o campo está vazio', () => {
    const result = cepSearchSchema.safeParse({ cep: '' })
    expect(result.error?.issues[0].message).toBe('Informe o CEP.')
  })

  it('recusa CEP incompleto ou com letras', () => {
    for (const cep of ['0100', '01001-00', 'abcde-fgh', '010010000']) {
      const result = cepSearchSchema.safeParse({ cep })
      expect(result.error?.issues[0].message).toBe('O CEP precisa ter 8 dígitos.')
    }
  })
})
