import type { Address } from '../schemas/address'
import { maskCep } from './cep'

type AddressParts = Pick<Address, 'street' | 'neighborhood' | 'city' | 'state'>

export function formatCityState(address: Pick<Address, 'city' | 'state'>): string {
  return `${address.city}/${address.state}`
}

export function formatAddressLine(address: AddressParts): string {
  return [address.street, address.neighborhood, formatCityState(address)]
    .filter((part) => part.length > 0)
    .join(', ')
}

export function formatCep(cep: string): string {
  return maskCep(cep)
}

export const SOURCE_LABELS: Record<Address['source'], string> = {
  viacep: 'ViaCEP',
  brasilapi: 'BrasilAPI',
}
