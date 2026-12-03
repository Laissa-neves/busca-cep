import { onlyDigits } from '../lib/cep'
import { fetchJson, InvalidResponseError, type RequestOptions } from '../lib/http'
import type { Address } from '../schemas/address'
import type { AddressSearchValues } from '../schemas/addressSearch'
import {
  viaCepResponseSchema,
  viaCepSearchResponseSchema,
  type ViaCepAddress,
} from '../schemas/api'
import { CepNotFoundError } from './errors'

const BASE_URL = 'https://viacep.com.br/ws'

function normalize(data: ViaCepAddress): Address {
  return {
    cep: onlyDigits(data.cep),
    street: data.logradouro,
    complement: data.complemento,
    neighborhood: data.bairro,
    city: data.localidade,
    state: data.uf,
    source: 'viacep',
  }
}

export async function fetchFromViaCep(cep: string, options?: RequestOptions): Promise<Address> {
  const json = await fetchJson(`${BASE_URL}/${cep}/json/`, options)
  const parsed = viaCepResponseSchema.safeParse(json)
  if (!parsed.success) throw new InvalidResponseError()
  if ('erro' in parsed.data) throw new CepNotFoundError()
  return normalize(parsed.data)
}

export async function searchViaCep(
  params: AddressSearchValues,
  options?: RequestOptions,
): Promise<Address[]> {
  const city = encodeURIComponent(params.city)
  const street = encodeURIComponent(params.street)
  const json = await fetchJson(`${BASE_URL}/${params.state}/${city}/${street}/json/`, options)
  const parsed = viaCepSearchResponseSchema.safeParse(json)
  if (!parsed.success) throw new InvalidResponseError()
  return parsed.data.map(normalize)
}
