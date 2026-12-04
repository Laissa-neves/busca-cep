import { z } from 'zod'
import { UFS } from '../lib/ufs'

export const addressSearchSchema = z.object({
  state: z.enum(UFS, 'Selecione a UF.'),
  // o ViaCEP usa a barra para separar os trechos da URL e responde 400 quando ela aparece no nome
  city: z
    .string()
    .trim()
    .min(3, 'Informe ao menos 3 caracteres da cidade.')
    .refine((value) => !value.includes('/'), 'Não use barra (/) no nome.'),
  street: z
    .string()
    .trim()
    .min(3, 'Informe ao menos 3 caracteres do logradouro.')
    .refine((value) => !value.includes('/'), 'Não use barra (/) no nome.'),
})

export type AddressSearchValues = z.infer<typeof addressSearchSchema>
