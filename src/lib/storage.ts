import type { z } from 'zod'

export const STORAGE_KEYS = {
  history: 'busca-cep:historico',
  favorites: 'busca-cep:favoritos',
  addresses: 'busca-cep:enderecos',
} as const

// Lê e valida. Conteúdo ausente, corrompido ou fora do schema vira o valor padrão.
export function readStorage<Schema extends z.ZodType>(
  key: string,
  schema: Schema,
  fallback: z.infer<Schema>,
): z.infer<Schema> {
  try {
    const raw = window.localStorage.getItem(key)
    if (raw === null) return fallback
    const parsed = schema.safeParse(JSON.parse(raw))
    return parsed.success ? parsed.data : fallback
  } catch {
    return fallback
  }
}

// Lê uma lista e descarta só os itens que não passam no schema, sem perder os outros.
export function readList<Item>(key: string, itemSchema: z.ZodType<Item>): Item[] {
  try {
    const raw = window.localStorage.getItem(key)
    if (raw === null) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.flatMap((item) => {
      const result = itemSchema.safeParse(item)
      return result.success ? [result.data] : []
    })
  } catch {
    return []
  }
}

export function writeStorage(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Armazenamento cheio ou bloqueado: a lista segue valendo só em memória.
  }
}
