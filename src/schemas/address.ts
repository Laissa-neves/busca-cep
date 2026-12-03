import { z } from 'zod'

export const addressSourceSchema = z.enum(['viacep', 'brasilapi'])

// Formato único usado pela aplicação, seja qual for a API de origem.
export const addressSchema = z.object({
  cep: z.string().regex(/^\d{8}$/),
  street: z.string(),
  complement: z.string(),
  neighborhood: z.string(),
  city: z.string(),
  state: z.string(),
  source: addressSourceSchema,
})

export type AddressSource = z.infer<typeof addressSourceSchema>
export type Address = z.infer<typeof addressSchema>
