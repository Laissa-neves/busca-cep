import { onlyDigits } from '../lib/cep'
import { fetchJson, HttpError, InvalidResponseError, type RequestOptions } from '../lib/http'
import type { Address } from '../schemas/address'
import { brasilApiAddressSchema } from '../schemas/api'
import { CepNotFoundError } from './errors'

const BASE_URL = 'https://brasilapi.com.br/api/cep/v2'

export async function fetchFromBrasilApi(cep: string, options?: RequestOptions): Promise<Address> {
  let json: unknown
  try {
    json = await fetchJson(`${BASE_URL}/${cep}`, options)
  } catch (error) {
    if (error instanceof HttpError && error.status === 404) throw new CepNotFoundError()
    throw error
  }

  const parsed = brasilApiAddressSchema.safeParse(json)
  if (!parsed.success) throw new InvalidResponseError()

  return {
    cep: onlyDigits(parsed.data.cep),
    street: parsed.data.street,
    complement: '',
    neighborhood: parsed.data.neighborhood,
    city: parsed.data.city,
    state: parsed.data.state,
    source: 'brasilapi',
  }
}
