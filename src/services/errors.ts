export class CepNotFoundError extends Error {
  constructor() {
    super('CEP não encontrado')
    this.name = 'CepNotFoundError'
  }
}

export class ServiceUnavailableError extends Error {
  constructor() {
    super('Nenhuma das fontes respondeu')
    this.name = 'ServiceUnavailableError'
  }
}
