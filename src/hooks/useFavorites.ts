import { useCallback } from 'react'
import { STORAGE_KEYS } from '../lib/storage'
import type { Address } from '../schemas/address'
import { addressSchema } from '../schemas/address'
import { useStoredList } from './useStoredList'

export function useFavorites() {
  const [favorites, setFavorites] = useStoredList<Address>(STORAGE_KEYS.favorites, addressSchema)

  const isFavorite = useCallback(
    (cep: string) => favorites.some((favorite) => favorite.cep === cep),
    [favorites],
  )

  const toggle = useCallback(
    (address: Address) => {
      setFavorites((current) =>
        current.some((favorite) => favorite.cep === address.cep)
          ? current.filter((favorite) => favorite.cep !== address.cep)
          : [address, ...current],
      )
    },
    [setFavorites],
  )

  const remove = useCallback(
    (cep: string) => setFavorites((current) => current.filter((item) => item.cep !== cep)),
    [setFavorites],
  )

  const clear = useCallback(() => setFavorites([]), [setFavorites])

  return { favorites, isFavorite, toggle, remove, clear }
}
