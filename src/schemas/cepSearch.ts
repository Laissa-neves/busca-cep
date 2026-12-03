import { z } from 'zod'

export const cepFieldSchema = z
  .string()
  .trim()
  .min(1, 'Informe o CEP.')
  .regex(/^\d{5}-?\d{3}$/, 'O CEP precisa ter 8 dígitos.')

export const cepSearchSchema = z.object({
  cep: cepFieldSchema,
})

export type CepSearchValues = z.infer<typeof cepSearchSchema>
