export class HttpError extends Error {
  readonly status: number

  constructor(status: number) {
    super(`Resposta HTTP ${status}`)
    this.name = 'HttpError'
    this.status = status
  }
}

export class NetworkError extends Error {
  constructor() {
    super('Falha de rede')
    this.name = 'NetworkError'
  }
}

export class TimeoutError extends Error {
  constructor() {
    super('Tempo de resposta esgotado')
    this.name = 'TimeoutError'
  }
}

export class InvalidResponseError extends Error {
  constructor() {
    super('Resposta fora do formato esperado')
    this.name = 'InvalidResponseError'
  }
}

export const DEFAULT_TIMEOUT_MS = 8000

export type RequestOptions = {
  signal?: AbortSignal
  timeoutMs?: number
}

export async function fetchJson(url: string, options: RequestOptions = {}): Promise<unknown> {
  const { signal, timeoutMs = DEFAULT_TIMEOUT_MS } = options
  const timeout = AbortSignal.timeout(timeoutMs)
  const combined = signal ? AbortSignal.any([signal, timeout]) : timeout

  let response: Response
  try {
    response = await fetch(url, { signal: combined })
  } catch (error) {
    // Cancelamento pedido por quem chamou não é falha da API.
    if (signal?.aborted) throw error
    if (timeout.aborted) throw new TimeoutError()
    throw new NetworkError()
  }

  if (!response.ok) throw new HttpError(response.status)

  try {
    return await response.json()
  } catch {
    throw new InvalidResponseError()
  }
}
