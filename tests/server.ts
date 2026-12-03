import { http, HttpResponse } from 'msw/http'
import { setupServer } from 'msw/node'

export const VIACEP_CEP_URL = 'https://viacep.com.br/ws/:cep/json/'
export const VIACEP_SEARCH_URL = 'https://viacep.com.br/ws/:uf/:city/:street/json/'
export const BRASILAPI_URL = 'https://brasilapi.com.br/api/cep/v2/:cep'

export const viaCepSe = {
  cep: '01001-000',
  logradouro: 'Praça da Sé',
  complemento: 'lado ímpar',
  unidade: '',
  bairro: 'Sé',
  localidade: 'São Paulo',
  uf: 'SP',
  estado: 'São Paulo',
  regiao: 'Sudeste',
  ibge: '3550308',
  gia: '1004',
  ddd: '11',
  siafi: '7107',
}

export const viaCepPaulista = {
  ...viaCepSe,
  cep: '01310-100',
  logradouro: 'Avenida Paulista',
  complemento: 'de 612 a 1510 - lado par',
  bairro: 'Bela Vista',
}

export const brasilApiSe = {
  cep: '01001000',
  state: 'SP',
  city: 'São Paulo',
  neighborhood: 'Sé',
  street: 'Praça da Sé',
  service: 'open-cep',
}

export const viaCepSearchResults = [
  {
    ...viaCepSe,
    cep: '91420-270',
    logradouro: 'Rua São Domingos',
    complemento: '',
    bairro: 'Bom Jesus',
    localidade: 'Porto Alegre',
    uf: 'RS',
  },
  {
    ...viaCepSe,
    cep: '91040-000',
    logradouro: 'Rua Domingos Rubbo',
    complemento: '',
    bairro: 'Cristo Redentor',
    localidade: 'Porto Alegre',
    uf: 'RS',
  },
]

const viaCepByCep: Record<string, unknown> = {
  '01001000': viaCepSe,
  '01310100': viaCepPaulista,
}

// Padrão: ViaCEP no ar. Cada teste troca o que precisar com server.use().
export const server = setupServer(
  http.get(VIACEP_CEP_URL, ({ params }) =>
    HttpResponse.json(viaCepByCep[String(params.cep)] ?? { erro: 'true' }),
  ),
  http.get(VIACEP_SEARCH_URL, () => HttpResponse.json(viaCepSearchResults)),
  http.get(BRASILAPI_URL, () => HttpResponse.json(brasilApiSe)),
)

export const viaCepDown = http.get(VIACEP_CEP_URL, () => new HttpResponse(null, { status: 503 }))

export const viaCepNetworkError = http.get(VIACEP_CEP_URL, () => HttpResponse.error())

export const brasilApiDown = http.get(BRASILAPI_URL, () => new HttpResponse(null, { status: 500 }))

export const brasilApiNotFound = http.get(BRASILAPI_URL, () =>
  HttpResponse.json({ name: 'CepPromiseError', type: 'service_error' }, { status: 404 }),
)
