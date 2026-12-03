import { z } from 'zod'
import { UFS } from '../lib/ufs'
import { cepFieldSchema } from './cepSearch'

export const addressFormSchema = z.object({
  cep: cepFieldSchema,
  street: z.string().trim().min(1, 'Informe o logradouro.').max(120, 'Use até 120 caracteres.'),
  number: z
    .string()
    .trim()
    .min(1, 'Informe o número ou S/N.')
    .regex(/^(\d{1,6}[A-Za-z]?|[Ss]\/?[Nn])$/, 'Use apenas o número (ex.: 120, 45B) ou S/N.'),
  complement: z.string().trim().max(60, 'Use até 60 caracteres.'),
  neighborhood: z.string().trim().min(1, 'Informe o bairro.').max(80, 'Use até 80 caracteres.'),
  city: z.string().trim().min(1, 'Informe a cidade.').max(80, 'Use até 80 caracteres.'),
  state: z.enum(UFS, 'Selecione a UF.'),
})

export type AddressFormValues = z.infer<typeof addressFormSchema>
