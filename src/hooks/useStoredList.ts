import { useEffect, useState, type Dispatch, type SetStateAction } from 'react'
import type { z } from 'zod'
import { readList, writeStorage } from '../lib/storage'

export function useStoredList<Item>(
  key: string,
  itemSchema: z.ZodType<Item>,
): [Item[], Dispatch<SetStateAction<Item[]>>] {
  const [items, setItems] = useState<Item[]>(() => readList(key, itemSchema))

  useEffect(() => {
    writeStorage(key, items)
  }, [key, items])

  return [items, setItems]
}
