import { QueryClient } from '@tanstack/react-query'

const ONE_HOUR = 60 * 60 * 1000

export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // Endereço de CEP muda raramente: a mesma consulta na sessão sai do cache.
        staleTime: ONE_HOUR,
        gcTime: ONE_HOUR,
        retry: 1,
        refetchOnWindowFocus: false,
      },
    },
  })
}
