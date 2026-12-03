import { z } from 'zod'

const optionalText = z
  .string()
  .nullish()
  .transform((value) => value ?? '')

export const viaCepAddressSchema = z.object({
  cep: z.string(),
  logradouro: optionalText,
  complemento: optionalText,
  bairro: optionalText,
  localidade: z.string(),
  uf: z.string(),
})

// CEP inexistente chega com status 200 e este corpo.
export const viaCepNotFoundSchema = z.object({
  erro: z.union([z.literal(true), z.literal('true')]),
})

export const viaCepResponseSchema = z.union([viaCepNotFoundSchema, viaCepAddressSchema])

export const viaCepSearchResponseSchema = z.array(viaCepAddressSchema)

export const brasilApiAddressSchema = z.object({
  cep: z.string(),
  state: z.string(),
  city: z.string(),
  neighborhood: optionalText,
  street: optionalText,
})

export type ViaCepAddress = z.infer<typeof viaCepAddressSchema>
export type BrasilApiAddress = z.infer<typeof brasilApiAddressSchema>
