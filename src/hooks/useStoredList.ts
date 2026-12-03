import { useEffect, useState, type Dispatch, type SetStateAction } from 'react'
import type { z } from 'zod'
import { readStorage, writeStorage } from '../lib/storage'

export function useStoredList<Item>(
  key: string,
  schema: z.ZodType<Item[]>,
): [Item[], Dispatch<SetStateAction<Item[]>>] {
  const [items, setItems] = useState<Item[]>(() => readStorage(key, schema, []))

  useEffect(() => {
    writeStorage(key, items)
  }, [key, items])

  return [items, setItems]
}
