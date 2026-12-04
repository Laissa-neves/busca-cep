import { useCallback } from 'react'
import { STORAGE_KEYS } from '../lib/storage'
import type { Address } from '../schemas/address'
import { historyEntrySchema, type HistoryEntry } from '../schemas/storage'
import { useStoredList } from './useStoredList'

export const HISTORY_LIMIT = 10

export function useHistory() {
  const [entries, setEntries] = useStoredList<HistoryEntry>(STORAGE_KEYS.history, historyEntrySchema)

  // A consulta repetida sobe para o topo em vez de duplicar.
  const add = useCallback(
    (address: Address) => {
      setEntries((current) =>
        [
          { ...address, searchedAt: new Date().toISOString() },
          ...current.filter((entry) => entry.cep !== address.cep),
        ].slice(0, HISTORY_LIMIT),
      )
    },
    [setEntries],
  )

  const remove = useCallback(
    (cep: string) => setEntries((current) => current.filter((entry) => entry.cep !== cep)),
    [setEntries],
  )

  const clear = useCallback(() => setEntries([]), [setEntries])

  return { entries, add, remove, clear }
}
