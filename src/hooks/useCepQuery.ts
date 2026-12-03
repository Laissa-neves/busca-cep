import { useQuery } from '@tanstack/react-query'
import { lookupCep } from '../services/lookupCep'

export function useCepQuery(cep: string | null) {
  return useQuery({
    queryKey: ['cep', cep],
    queryFn: ({ signal }) => lookupCep(cep ?? '', { signal }),
    enabled: cep !== null && /^\d{8}$/.test(cep),
    // A nova tentativa já é a troca de fonte dentro de lookupCep.
    retry: false,
  })
}
