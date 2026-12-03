import { z } from 'zod'
import { addressSchema } from './address'
import { addressFormSchema } from './addressForm'

export const historyEntrySchema = addressSchema.extend({
  searchedAt: z.iso.datetime(),
})

export const historySchema = z.array(historyEntrySchema)

export const favoritesSchema = z.array(addressSchema)

export const savedAddressSchema = addressFormSchema.extend({
  id: z.string().min(1),
  createdAt: z.iso.datetime(),
})

export const savedAddressesSchema = z.array(savedAddressSchema)

export type HistoryEntry = z.infer<typeof historyEntrySchema>
export type SavedAddress = z.infer<typeof savedAddressSchema>
