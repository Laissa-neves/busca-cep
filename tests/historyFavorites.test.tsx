import { screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { STORAGE_KEYS } from '../src/lib/storage'
import { renderApp } from './render'

type User = ReturnType<typeof renderApp>['user']

const storedSe = {
  cep: '01001000',
  street: 'Praça da Sé',
  complement: 'lado ímpar',
  neighborhood: 'Sé',
  city: 'São Paulo',
  state: 'SP',
  source: 'viacep',
}

function cepInput() {
  return within(screen.getByRole('tabpanel')).getByRole('textbox', { name: 'CEP' })
}

async function search(user: User, cep: string, street: string) {
  await user.clear(cepInput())
  await user.type(cepInput(), cep)
  await user.click(screen.getByRole('button', { name: 'Consultar' }))
  await within(await screen.findByRole('article')).findByText(street)
}

function historyPanel() {
  return within(screen.getByRole('region', { name: /Histórico/ }))
}

function favoritesPanel() {
  return within(screen.getByRole('region', { name: /Favoritos/ }))
}

function stored(key: string): Array<{ cep: string }> {
  return JSON.parse(window.localStorage.getItem(key) ?? '[]')
}

describe('histórico', () => {
  it('guarda as consultas com sucesso, a mais recente primeiro, sem duplicar', async () => {
    const { user } = renderApp()

    await search(user, '01001000', 'Praça da Sé')
    await search(user, '01310100', 'Avenida Paulista')
    await search(user, '01001000', 'Praça da Sé')

    const items = historyPanel().getAllByRole('listitem')
    expect(items).toHaveLength(2)
    expect(within(items[0]).getByText('01001-000')).toBeInTheDocument()
    expect(within(items[1]).getByText('01310-100')).toBeInTheDocument()
    await waitFor(() =>
      expect(stored(STORAGE_KEYS.history).map((entry) => entry.cep)).toEqual([
        '01001000',
        '01310100',
      ]),
    )
  })

  it('não guarda CEP inexistente', async () => {
    const { user } = renderApp()

    await user.type(cepInput(), '99999999')
    await user.click(screen.getByRole('button', { name: 'Consultar' }))
    await screen.findByText('CEP não encontrado')

    expect(historyPanel().queryAllByRole('listitem')).toHaveLength(0)
  })

  it('consulta de novo ao clicar em um item', async () => {
    const { user } = renderApp()
    await search(user, '01001000', 'Praça da Sé')
    await search(user, '01310100', 'Avenida Paulista')

    await user.click(screen.getByRole('tab', { name: 'Cadastro' }))
    await user.click(historyPanel().getByRole('button', { name: /Consultar o CEP 01001-000/ }))

    expect(screen.getByRole('tab', { name: 'Por CEP' })).toHaveAttribute('aria-selected', 'true')
    const card = await screen.findByRole('article', { name: 'Endereço do CEP 01001-000' })
    expect(within(card).getByText('Praça da Sé')).toBeInTheDocument()
    expect(cepInput()).toHaveValue('01001-000')
  })

  it('remove um item e limpa a lista', async () => {
    const { user } = renderApp()
    await search(user, '01001000', 'Praça da Sé')
    await search(user, '01310100', 'Avenida Paulista')

    await user.click(historyPanel().getByRole('button', { name: 'Remover 01310-100 do histórico' }))
    expect(historyPanel().getAllByRole('listitem')).toHaveLength(1)

    await user.click(historyPanel().getByRole('button', { name: 'Limpar histórico' }))
    expect(historyPanel().queryAllByRole('listitem')).toHaveLength(0)
    expect(historyPanel().getByText(/As últimas consultas/)).toBeInTheDocument()
    await waitFor(() => expect(stored(STORAGE_KEYS.history)).toEqual([]))
  })

  it('carrega o que estava salvo e ignora conteúdo inválido', () => {
    window.localStorage.setItem(
      STORAGE_KEYS.history,
      JSON.stringify([{ ...storedSe, searchedAt: '2026-01-10T12:00:00.000Z' }]),
    )
    window.localStorage.setItem(STORAGE_KEYS.favorites, JSON.stringify([{ cep: 'x' }]))

    renderApp()

    expect(historyPanel().getByText('01001-000')).toBeInTheDocument()
    expect(favoritesPanel().queryAllByRole('listitem')).toHaveLength(0)
  })
})

describe('favoritos', () => {
  it('adiciona e remove pelo botão do resultado', async () => {
    const { user } = renderApp()
    await search(user, '01001000', 'Praça da Sé')

    const toggle = screen.getByRole('button', { name: 'Favoritar 01001-000' })
    expect(toggle).toHaveAttribute('aria-pressed', 'false')

    await user.click(toggle)
    expect(toggle).toHaveAttribute('aria-pressed', 'true')
    expect(favoritesPanel().getByText('01001-000')).toBeInTheDocument()
    await waitFor(() => expect(stored(STORAGE_KEYS.favorites)).toHaveLength(1))

    await user.click(toggle)
    expect(toggle).toHaveAttribute('aria-pressed', 'false')
    expect(favoritesPanel().queryAllByRole('listitem')).toHaveLength(0)
  })

  it('consulta ao clicar, remove pela lista e limpa tudo', async () => {
    window.localStorage.setItem(
      STORAGE_KEYS.favorites,
      JSON.stringify([storedSe, { ...storedSe, cep: '01310100', street: 'Avenida Paulista' }]),
    )
    const { user } = renderApp()

    await user.click(favoritesPanel().getByRole('button', { name: /Consultar o CEP 01310-100/ }))
    const card = await screen.findByRole('article', { name: 'Endereço do CEP 01310-100' })
    expect(within(card).getByRole('button', { name: 'Favoritar 01310-100' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )

    await user.click(
      favoritesPanel().getByRole('button', { name: 'Remover 01310-100 dos favoritos' }),
    )
    expect(favoritesPanel().getAllByRole('listitem')).toHaveLength(1)

    await user.click(favoritesPanel().getByRole('button', { name: 'Limpar favoritos' }))
    expect(favoritesPanel().queryAllByRole('listitem')).toHaveLength(0)
    await waitFor(() => expect(stored(STORAGE_KEYS.favorites)).toEqual([]))
  })
})
