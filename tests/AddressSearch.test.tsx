import { screen, within } from '@testing-library/react'
import { http, HttpResponse } from 'msw/http'
import { describe, expect, it } from 'vitest'
import { renderApp } from './render'
import { server, VIACEP_SEARCH_URL, viaCepSearchResults } from './server'

type User = ReturnType<typeof renderApp>['user']

async function openTab(user: User) {
  await user.click(screen.getByRole('tab', { name: 'Por endereço' }))
  return within(screen.getByRole('tabpanel', { name: 'Por endereço' }))
}

describe('busca inversa', () => {
  it('lista os endereços encontrados por UF, cidade e logradouro', async () => {
    let requested = ''
    server.use(
      http.get(VIACEP_SEARCH_URL, ({ request }) => {
        requested = request.url
        return HttpResponse.json(viaCepSearchResults)
      }),
    )
    const { user } = renderApp()
    const panel = await openTab(user)

    await user.selectOptions(panel.getByLabelText('UF'), 'RS')
    await user.type(panel.getByLabelText('Cidade'), 'Porto Alegre')
    await user.type(panel.getByLabelText('Logradouro'), 'Domingos')
    await user.click(panel.getByRole('button', { name: 'Buscar endereços' }))

    expect(await panel.findByText('2 endereços encontrados')).toBeInTheDocument()
    expect(requested).toBe('https://viacep.com.br/ws/RS/Porto%20Alegre/Domingos/json/')

    const items = panel.getAllByRole('listitem')
    expect(items).toHaveLength(2)
    expect(within(items[0]).getByText('Rua São Domingos')).toBeInTheDocument()
    expect(within(items[0]).getByText('Bom Jesus, Porto Alegre/RS')).toBeInTheDocument()
    expect(within(items[1]).getByText('91040-000')).toBeInTheDocument()
  })

  it('exige UF e ao menos 3 caracteres em cidade e logradouro', async () => {
    const { user } = renderApp()
    const panel = await openTab(user)

    await user.type(panel.getByLabelText('Cidade'), 'Po')
    await user.type(panel.getByLabelText('Logradouro'), 'Do')
    await user.click(panel.getByRole('button', { name: 'Buscar endereços' }))

    expect(panel.getByLabelText('UF')).toHaveAccessibleDescription('Selecione a UF.')
    expect(panel.getByLabelText('Cidade')).toHaveAccessibleDescription(
      'Informe ao menos 3 caracteres da cidade.',
    )
    expect(panel.getByLabelText('Logradouro')).toHaveAccessibleDescription(
      /Informe ao menos 3 caracteres do logradouro\./,
    )
    expect(panel.getByLabelText('Logradouro')).toBeInvalid()
  })

  it('recusa barra no nome, que o ViaCEP não aceita', async () => {
    const { user } = renderApp()
    const panel = await openTab(user)

    await user.selectOptions(panel.getByLabelText('UF'), 'SP')
    await user.type(panel.getByLabelText('Cidade'), 'São Paulo')
    await user.type(panel.getByLabelText('Logradouro'), 'Rua 1/2')
    await user.click(panel.getByRole('button', { name: 'Buscar endereços' }))

    expect(panel.getByLabelText('Logradouro')).toHaveAccessibleDescription(/Não use barra/)
  })

  it('avisa quando nenhum endereço é encontrado', async () => {
    server.use(http.get(VIACEP_SEARCH_URL, () => HttpResponse.json([])))
    const { user } = renderApp()
    const panel = await openTab(user)

    await user.selectOptions(panel.getByLabelText('UF'), 'RS')
    await user.type(panel.getByLabelText('Cidade'), 'Porto Alegre')
    await user.type(panel.getByLabelText('Logradouro'), 'Xyzw')
    await user.click(panel.getByRole('button', { name: 'Buscar endereços' }))

    expect(await panel.findByText('Nenhum endereço encontrado')).toBeInTheDocument()
  })

  it('mostra erro quando o ViaCEP falha na busca', async () => {
    server.use(http.get(VIACEP_SEARCH_URL, () => new HttpResponse(null, { status: 500 })))
    const { user } = renderApp()
    const panel = await openTab(user)

    await user.selectOptions(panel.getByLabelText('UF'), 'RS')
    await user.type(panel.getByLabelText('Cidade'), 'Porto Alegre')
    await user.type(panel.getByLabelText('Logradouro'), 'Domingos')
    await user.click(panel.getByRole('button', { name: 'Buscar endereços' }))

    expect(await panel.findByText('Não foi possível buscar agora')).toBeInTheDocument()
  })

  it('favorita um resultado da lista', async () => {
    const { user } = renderApp()
    const panel = await openTab(user)

    await user.selectOptions(panel.getByLabelText('UF'), 'RS')
    await user.type(panel.getByLabelText('Cidade'), 'Porto Alegre')
    await user.type(panel.getByLabelText('Logradouro'), 'Domingos')
    await user.click(panel.getByRole('button', { name: 'Buscar endereços' }))

    await user.click(await panel.findByRole('button', { name: 'Favoritar 91420-270' }))

    const favorites = within(screen.getByRole('region', { name: /Favoritos/ }))
    expect(favorites.getByText('91420-270')).toBeInTheDocument()
  })
})
