import {
  HttpError,
  InvalidResponseError,
  NetworkError,
  TimeoutError,
  type RequestOptions,
} from '../lib/http'
import type { Address } from '../schemas/address'
import { fetchFromBrasilApi } from './brasilapi'
import { CepNotFoundError, ServiceUnavailableError } from './errors'
import { fetchFromViaCep } from './viacep'

// Só falha da fonte justifica a segunda tentativa. CEP inexistente vem como {"erro": true}
// com status 200, então qualquer status de erro (429, 5xx...) conta como falha do ViaCEP.
function isSourceFailure(error: unknown): boolean {
  return (
    error instanceof NetworkError ||
    error instanceof TimeoutError ||
    error instanceof InvalidResponseError ||
    error instanceof HttpError
  )
}

export async function lookupCep(cep: string, options?: RequestOptions): Promise<Address> {
  try {
    return await fetchFromViaCep(cep, options)
  } catch (error) {
    if (!isSourceFailure(error)) throw error
  }

  try {
    return await fetchFromBrasilApi(cep, options)
  } catch (error) {
    if (error instanceof CepNotFoundError || options?.signal?.aborted) throw error
    throw new ServiceUnavailableError()
  }
}
