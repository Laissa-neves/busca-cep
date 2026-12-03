import { useQuery } from '@tanstack/react-query'
import type { AddressSearchValues } from '../schemas/addressSearch'
import { searchViaCep } from '../services/viacep'

export function useAddressSearch(params: AddressSearchValues | null) {
  return useQuery({
    queryKey: [
      'address-search',
      params?.state,
      params?.city.toLowerCase(),
      params?.street.toLowerCase(),
    ],
    queryFn: ({ signal }) => searchViaCep(params as AddressSearchValues, { signal }),
    enabled: params !== null,
  })
}
