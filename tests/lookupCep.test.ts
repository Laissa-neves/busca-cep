import { delay } from 'msw'
import { http, HttpResponse } from 'msw/http'
import { describe, expect, it } from 'vitest'
import { CepNotFoundError, ServiceUnavailableError } from '../src/services/errors'
import { lookupCep } from '../src/services/lookupCep'
import { searchViaCep } from '../src/services/viacep'
import {
  BRASILAPI_URL,
  brasilApiDown,
  brasilApiNotFound,
  server,
  VIACEP_CEP_URL,
  VIACEP_SEARCH_URL,
  viaCepDown,
  viaCepNetworkError,
} from './server'

const fromBrasilApi = {
  cep: '01001000',
  street: 'Praça da Sé',
  complement: '',
  neighborhood: 'Sé',
  city: 'São Paulo',
  state: 'SP',
  source: 'brasilapi',
}

describe('lookupCep', () => {
  it('normaliza a resposta do ViaCEP', async () => {
    await expect(lookupCep('01001000')).resolves.toEqual({
      cep: '01001000',
      street: 'Praça da Sé',
      complement: 'lado ímpar',
      neighborhood: 'Sé',
      city: 'São Paulo',
      state: 'SP',
      source: 'viacep',
    })
  })

  it('trata {"erro": true} com status 200 como CEP inexistente, sem chamar a BrasilAPI', async () => {
    let brasilApiCalls = 0
    server.use(
      http.get(VIACEP_CEP_URL, () => HttpResponse.json({ erro: true })),
      http.get(BRASILAPI_URL, () => {
        brasilApiCalls += 1
        return HttpResponse.json({})
      }),
    )

    await expect(lookupCep('99999999')).rejects.toBeInstanceOf(CepNotFoundError)
    expect(brasilApiCalls).toBe(0)
  })

  it('usa a BrasilAPI quando o ViaCEP recusa por excesso de pedidos (429)', async () => {
    server.use(http.get(VIACEP_CEP_URL, () => new HttpResponse(null, { status: 429 })))
    await expect(lookupCep('01001000')).resolves.toEqual(fromBrasilApi)
  })

  it('usa a BrasilAPI quando o ViaCEP responde 5xx', async () => {
    server.use(viaCepDown)
    await expect(lookupCep('01001000')).resolves.toEqual(fromBrasilApi)
  })

  it('usa a BrasilAPI quando o ViaCEP tem erro de rede', async () => {
    server.use(viaCepNetworkError)
    await expect(lookupCep('01001000')).resolves.toEqual(fromBrasilApi)
  })

  it('usa a BrasilAPI quando o ViaCEP estoura o tempo limite', async () => {
    server.use(
      http.get(VIACEP_CEP_URL, async () => {
        await delay(500)
        return HttpResponse.json({})
      }),
    )
    await expect(lookupCep('01001000', { timeoutMs: 30 })).resolves.toEqual(fromBrasilApi)
  })

  it('usa a BrasilAPI quando o ViaCEP devolve um corpo fora do formato', async () => {
    server.use(http.get(VIACEP_CEP_URL, () => HttpResponse.json({ inesperado: 1 })))
    await expect(lookupCep('01001000')).resolves.toEqual(fromBrasilApi)
  })

  it('aceita logradouro e bairro nulos da BrasilAPI', async () => {
    server.use(
      viaCepDown,
      http.get(BRASILAPI_URL, () =>
        HttpResponse.json({
          cep: '69980000',
          state: 'AC',
          city: 'Cruzeiro do Sul',
          neighborhood: null,
          street: null,
        }),
      ),
    )
    await expect(lookupCep('69980000')).resolves.toMatchObject({
      street: '',
      neighborhood: '',
      city: 'Cruzeiro do Sul',
    })
  })

  it('devolve CEP inexistente quando a BrasilAPI responde 404 no fallback', async () => {
    server.use(viaCepDown, brasilApiNotFound)
    await expect(lookupCep('99999999')).rejects.toBeInstanceOf(CepNotFoundError)
  })

  it('falha com ServiceUnavailableError quando as duas fontes caem', async () => {
    server.use(viaCepNetworkError, brasilApiDown)
    await expect(lookupCep('01001000')).rejects.toBeInstanceOf(ServiceUnavailableError)
  })
})

describe('searchViaCep', () => {
  it('codifica cidade e logradouro na URL e normaliza a lista', async () => {
    let requested = ''
    server.use(
      http.get(VIACEP_SEARCH_URL, ({ request }) => {
        requested = request.url
        return HttpResponse.json([
          { cep: '01310-100', logradouro: 'Avenida Paulista', bairro: 'Bela Vista', localidade: 'São Paulo', uf: 'SP' },
        ])
      }),
    )

    const results = await searchViaCep({ state: 'SP', city: 'São Paulo', street: 'Paulista' })

    expect(requested).toBe('https://viacep.com.br/ws/SP/S%C3%A3o%20Paulo/Paulista/json/')
    expect(results).toEqual([
      {
        cep: '01310100',
        street: 'Avenida Paulista',
        complement: '',
        neighborhood: 'Bela Vista',
        city: 'São Paulo',
        state: 'SP',
        source: 'viacep',
      },
    ])
  })
})
