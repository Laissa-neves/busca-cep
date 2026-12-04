import { screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { AddressRegistration } from '../src/components/AddressRegistration'
import { STORAGE_KEYS } from '../src/lib/storage'
import { renderWithQuery } from './render'
import { brasilApiDown, server, viaCepDown, viaCepNetworkError } from './server'

function field(name: string | RegExp) {
  return screen.getByLabelText(name)
}

describe('cadastro de endereço', () => {
  it('preenche o endereço ao completar o CEP e leva o foco para o número', async () => {
    const { user } = renderWithQuery(<AddressRegistration />)

    await user.type(field('CEP'), '01310100')

    await waitFor(() => expect(field('Logradouro')).toHaveValue('Avenida Paulista'))
    expect(field('CEP')).toHaveValue('01310-100')
    expect(field('Bairro')).toHaveValue('Bela Vista')
    expect(field('Cidade')).toHaveValue('São Paulo')
    expect(field('UF')).toHaveValue('SP')
    expect(field('Número')).toHaveValue('')
    expect(field(/Complemento/)).toHaveValue('')
    expect(field('Número')).toHaveFocus()
    expect(screen.getByTestId('cep-status')).toHaveTextContent('Endereço preenchido pelo ViaCEP')
  })

  it('preenche pela BrasilAPI quando o ViaCEP falha', async () => {
    server.use(viaCepDown)
    const { user } = renderWithQuery(<AddressRegistration />)

    await user.type(field('CEP'), '01001000')

    await waitFor(() => expect(field('Logradouro')).toHaveValue('Praça da Sé'))
    expect(screen.getByTestId('cep-status')).toHaveTextContent('Endereço preenchido pelo BrasilAPI')
  })

  it('deixa preencher à mão quando o CEP não existe ou a consulta falha', async () => {
    const { user } = renderWithQuery(<AddressRegistration />)

    await user.type(field('CEP'), '99999999')
    await waitFor(() =>
      expect(screen.getByTestId('cep-status')).toHaveTextContent('CEP não encontrado'),
    )
    expect(field('Logradouro')).toHaveValue('')

    server.use(viaCepNetworkError, brasilApiDown)
    await user.clear(field('CEP'))
    await user.type(field('CEP'), '01001000')
    await waitFor(() =>
      expect(screen.getByTestId('cep-status')).toHaveTextContent(
        'Não foi possível consultar o CEP agora',
      ),
    )
    expect(field('Logradouro')).toBeEnabled()
  })

  it('limpa o endereço preenchido quando o CEP muda para um que não existe', async () => {
    const { user } = renderWithQuery(<AddressRegistration />)

    await user.type(field('CEP'), '01310100')
    await waitFor(() => expect(field('Logradouro')).toHaveValue('Avenida Paulista'))

    await user.clear(field('CEP'))
    await user.type(field('CEP'), '99999999')
    await waitFor(() =>
      expect(screen.getByTestId('cep-status')).toHaveTextContent('CEP não encontrado'),
    )
    expect(field('Logradouro')).toHaveValue('')
    expect(field('Bairro')).toHaveValue('')
    expect(field('Cidade')).toHaveValue('')
    expect(field('UF')).toHaveValue('')
  })

  it('não apaga o que a pessoa corrigiu à mão ao redigitar o CEP', async () => {
    const { user } = renderWithQuery(<AddressRegistration />)

    await user.type(field('CEP'), '01310100')
    await waitFor(() => expect(field('Logradouro')).toHaveValue('Avenida Paulista'))
    await user.clear(field('Logradouro'))
    await user.type(field('Logradouro'), 'Av. Paulista, bloco B')

    await user.type(field('CEP'), '{Backspace}')
    expect(field('Bairro')).toHaveValue('')
    await user.type(field('CEP'), '0')

    await waitFor(() => expect(field('Bairro')).toHaveValue('Bela Vista'))
    expect(field('Logradouro')).toHaveValue('Av. Paulista, bloco B')
  })

  it('mostra os erros de validação ligados aos campos e não salva', async () => {
    const { user } = renderWithQuery(<AddressRegistration />)

    await user.click(screen.getByRole('button', { name: 'Salvar endereço' }))

    expect(field('CEP')).toHaveAccessibleDescription(/Informe o CEP\./)
    expect(field('Logradouro')).toHaveAccessibleDescription('Informe o logradouro.')
    expect(field('Número')).toHaveAccessibleDescription('Informe o número ou S/N.')
    expect(field('Bairro')).toHaveAccessibleDescription('Informe o bairro.')
    expect(field('Cidade')).toHaveAccessibleDescription('Informe a cidade.')
    expect(field('UF')).toHaveAccessibleDescription('Selecione a UF.')
    expect(field(/Complemento/)).toBeValid()
    expect(field('CEP')).toBeInvalid()
    expect(field('CEP')).toHaveFocus()
    expect(screen.getByText('Nenhum endereço cadastrado ainda.')).toBeInTheDocument()
  })

  it('recusa número fora do formato', async () => {
    const { user } = renderWithQuery(<AddressRegistration />)

    await user.type(field('CEP'), '01310100')
    await waitFor(() => expect(field('Número')).toHaveFocus())
    await user.type(field('Número'), 'perto da padaria')
    await user.click(screen.getByRole('button', { name: 'Salvar endereço' }))

    expect(field('Número')).toHaveAccessibleDescription(
      'Use apenas o número (ex.: 120, 45B) ou S/N.',
    )
    expect(screen.getByText('Nenhum endereço cadastrado ainda.')).toBeInTheDocument()
  })

  it('salva o endereço na lista e no localStorage, e permite remover', async () => {
    const { user } = renderWithQuery(<AddressRegistration />)

    await user.type(field('CEP'), '01310100')
    await waitFor(() => expect(field('Número')).toHaveFocus())
    await user.type(field('Número'), '1578')
    await user.type(field(/Complemento/), 'Conjunto 42')
    await user.click(screen.getByRole('button', { name: 'Salvar endereço' }))

    const list = within(screen.getByRole('region', { name: /Endereços cadastrados/ }))
    expect(await list.findByText('Avenida Paulista, 1578 - Conjunto 42')).toBeInTheDocument()
    expect(list.getByText('01310-100')).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Endereço salvo: Avenida Paulista, 1578.')
    expect(field('CEP')).toHaveValue('')
    expect(field('Logradouro')).toHaveValue('')

    await waitFor(() => {
      const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEYS.addresses) ?? '[]')
      expect(saved).toHaveLength(1)
      expect(saved[0]).toMatchObject({
        cep: '01310-100',
        street: 'Avenida Paulista',
        number: '1578',
        complement: 'Conjunto 42',
        neighborhood: 'Bela Vista',
        city: 'São Paulo',
        state: 'SP',
      })
    })

    await user.click(
      list.getByRole('button', { name: 'Remover o endereço Avenida Paulista, 1578 - Conjunto 42' }),
    )
    expect(screen.getByText('Nenhum endereço cadastrado ainda.')).toBeInTheDocument()
  })

  it('carrega os endereços já salvos', () => {
    window.localStorage.setItem(
      STORAGE_KEYS.addresses,
      JSON.stringify([
        {
          id: 'a1',
          createdAt: '2026-01-10T12:00:00.000Z',
          cep: '01001-000',
          street: 'Praça da Sé',
          number: 'S/N',
          complement: '',
          neighborhood: 'Sé',
          city: 'São Paulo',
          state: 'SP',
        },
      ]),
    )

    renderWithQuery(<AddressRegistration />)

    expect(screen.getByText('Praça da Sé, S/N')).toBeInTheDocument()
  })
})
