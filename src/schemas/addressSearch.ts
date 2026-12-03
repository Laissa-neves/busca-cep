import { z } from 'zod'
import { UFS } from '../lib/ufs'

export const addressSearchSchema = z.object({
  state: z.enum(UFS, 'Selecione a UF.'),
  city: z.string().trim().min(3, 'Informe ao menos 3 caracteres da cidade.'),
  street: z.string().trim().min(3, 'Informe ao menos 3 caracteres do logradouro.'),
})

export type AddressSearchValues = z.infer<typeof addressSearchSchema>
