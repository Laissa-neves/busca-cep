import { useCallback } from 'react'
import { maskCep } from '../lib/cep'
import { STORAGE_KEYS } from '../lib/storage'
import type { AddressFormValues } from '../schemas/addressForm'
import { savedAddressesSchema, type SavedAddress } from '../schemas/storage'
import { useStoredList } from './useStoredList'

export function useSavedAddresses() {
  const [addresses, setAddresses] = useStoredList<SavedAddress>(
    STORAGE_KEYS.addresses,
    savedAddressesSchema,
  )

  const add = useCallback(
    (values: AddressFormValues) => {
      const saved: SavedAddress = {
        ...values,
        cep: maskCep(values.cep),
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
      }
      setAddresses((current) => [saved, ...current])
    },
    [setAddresses],
  )

  const remove = useCallback(
    (id: string) => setAddresses((current) => current.filter((item) => item.id !== id)),
    [setAddresses],
  )

  return { addresses, add, remove }
}
