import { onlineManager } from '@tanstack/react-query'
import { act, screen, within } from '@testing-library/react'
import { delay } from 'msw'
import { http, HttpResponse } from 'msw/http'
import { describe, expect, it } from 'vitest'
import { renderApp } from './render'
import {
  brasilApiDown,
  server,
  VIACEP_CEP_URL,
  viaCepDown,
  viaCepNetworkError,
  viaCepSe,
} from './server'

type User = ReturnType<typeof renderApp>['user']

function cepInput() {
  return within(screen.getByRole('tabpanel')).getByRole('textbox', { name: 'CEP' })
}

async function search(user: User, cep: string) {
  await user.clear(cepInput())
  await user.type(cepInput(), cep)
  await user.click(screen.getByRole('button', { name: 'Consultar' }))
}

describe('consulta por CEP', () => {
  it('aplica a máscara enquanto a pessoa digita', async () => {
    const { user } = renderApp()

    await user.type(cepInput(), '01001000')
    expect(cepInput()).toHaveValue('01001-000')

    await user.clear(cepInput())
    await user.type(cepInput(), '0a1.0-0b1 0009')
    expect(cepInput()).toHaveValue('01001-000')
  })

  it('aceita CEP colado com ponto e hífen', async () => {
    const { user } = renderApp()

    await user.click(cepInput())
    await user.paste('01.001-000')
    expect(cepInput()).toHaveValue('01001-000')

    await user.click(screen.getByRole('button', { name: 'Consultar' }))
    expect(await screen.findByText('Praça da Sé')).toBeInTheDocument()
  })

  it('consulta de novo ao reenviar o mesmo CEP depois de uma falha', async () => {
    server.use(viaCepDown, brasilApiDown)
    const { user } = renderApp()

    await search(user, '01001000')
    expect(await screen.findByText('Não foi possível consultar agora')).toBeInTheDocument()

    server.resetHandlers()
    await user.click(screen.getByRole('button', { name: 'Consultar' }))
    expect(await screen.findByText('Praça da Sé')).toBeInTheDocument()
    expect(screen.queryByText('Não foi possível consultar agora')).not.toBeInTheDocument()
  })

  it('valida o campo vazio e o CEP incompleto, com o erro ligado ao campo', async () => {
    const { user } = renderApp()

    await user.click(screen.getByRole('button', { name: 'Consultar' }))
    expect(cepInput()).toHaveAccessibleDescription('Informe o CEP.')
    expect(cepInput()).toBeInvalid()

    await user.type(cepInput(), '0100')
    await user.click(screen.getByRole('button', { name: 'Consultar' }))
    expect(cepInput()).toHaveAccessibleDescription('O CEP precisa ter 8 dígitos.')
    expect(cepInput()).toHaveFocus()
  })

  it('mostra o endereço e a fonte quando o ViaCEP responde', async () => {
    const { user } = renderApp()

    await search(user, '01001000')

    const card = await screen.findByRole('article', { name: 'Endereço do CEP 01001-000' })
    expect(within(card).getByText('Praça da Sé')).toBeInTheDocument()
    expect(within(card).getByText('lado ímpar')).toBeInTheDocument()
    expect(within(card).getByText('Sé')).toBeInTheDocument()
    expect(within(card).getByText('São Paulo/SP')).toBeInTheDocument()
    expect(within(card).getByText('Fonte: ViaCEP')).toBeInTheDocument()
  })

  it('mostra o estado de carregando enquanto a resposta não chega', async () => {
    server.use(
      http.get(VIACEP_CEP_URL, async () => {
        await delay(150)
        return HttpResponse.json(viaCepSe)
      }),
    )
    const { user } = renderApp()

    await search(user, '01001000')

    expect(screen.getByText('Consultando o CEP 01001-000...')).toBeInTheDocument()
    expect(await screen.findByText('Fonte: ViaCEP')).toBeInTheDocument()
    expect(screen.queryByText('Consultando o CEP 01001-000...')).not.toBeInTheDocument()
  })

  it('avisa quando o CEP não existe', async () => {
    const { user } = renderApp()

    await search(user, '99999999')

    expect(await screen.findByText('CEP não encontrado')).toBeInTheDocument()
    expect(screen.queryByRole('article')).not.toBeInTheDocument()
    expect(screen.queryByText('Não foi possível consultar agora')).not.toBeInTheDocument()
  })

  it('cai para a BrasilAPI quando o ViaCEP falha e mostra a fonte', async () => {
    server.use(viaCepDown)
    const { user } = renderApp()

    await search(user, '01001000')

    const card = await screen.findByRole('article', { name: 'Endereço do CEP 01001-000' })
    expect(within(card).getByText('Fonte: BrasilAPI')).toBeInTheDocument()
    expect(within(card).getByText('Praça da Sé')).toBeInTheDocument()
    expect(within(card).getByText(/O ViaCEP não respondeu/)).toBeInTheDocument()
  })

  it('mostra erro com nova tentativa quando as duas fontes falham', async () => {
    server.use(viaCepNetworkError, brasilApiDown)
    const { user } = renderApp()

    await search(user, '01001000')

    const alert = await screen.findByRole('alert')
    expect(await within(alert).findByText('Não foi possível consultar agora')).toBeInTheDocument()
    expect(screen.queryByRole('article')).not.toBeInTheDocument()

    server.resetHandlers()
    await user.click(within(alert).getByRole('button', { name: 'Tentar novamente' }))

    expect(await screen.findByRole('article')).toBeInTheDocument()
    expect(screen.queryByText('Não foi possível consultar agora')).not.toBeInTheDocument()
  })

  it('avisa que está offline e consulta quando a conexão volta', async () => {
    const { user } = renderApp()
    act(() => onlineManager.setOnline(false))

    expect(screen.getByText(/Sem conexão\./)).toBeInTheDocument()

    await search(user, '01001000')

    expect(await screen.findByText('Você está sem conexão')).toBeInTheDocument()
    expect(screen.queryByRole('article')).not.toBeInTheDocument()

    act(() => onlineManager.setOnline(true))

    expect(await screen.findByRole('article')).toBeInTheDocument()
    expect(screen.queryByText('Você está sem conexão')).not.toBeInTheDocument()
  })

  it('usa o cache na segunda consulta do mesmo CEP', async () => {
    let calls = 0
    server.use(
      http.get(VIACEP_CEP_URL, () => {
        calls += 1
        return HttpResponse.json(viaCepSe)
      }),
    )
    const { user } = renderApp()

    await search(user, '01001000')
    await screen.findByRole('article')
    await search(user, '01001000')
    await screen.findByRole('article')

    expect(calls).toBe(1)
  })
})
