import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useAddressSearch } from '../hooks/useAddressSearch'
import { useOnlineStatus } from '../hooks/useOnlineStatus'
import { formatCep, formatCityState } from '../lib/format'
import type { Address } from '../schemas/address'
import { addressSearchSchema, type AddressSearchValues } from '../schemas/addressSearch'
import { FavoriteButton } from './FavoriteButton'
import { Button } from './ui/Button'
import { SelectField } from './ui/SelectField'
import { LoadingPanel, StatusPanel } from './ui/StatusPanel'
import { TextField } from './ui/TextField'
import { UfOptions } from './ui/UfOptions'

type AddressSearchProps = {
  onSelectCep: (cep: string) => void
  isFavorite: (cep: string) => boolean
  onToggleFavorite: (address: Address) => void
}

function resultCountLabel(count: number): string {
  return count === 1 ? '1 endereço encontrado' : `${count} endereços encontrados`
}

export function AddressSearch({ onSelectCep, isFavorite, onToggleFavorite }: AddressSearchProps) {
  const [params, setParams] = useState<AddressSearchValues | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(addressSearchSchema),
    defaultValues: { state: '' as AddressSearchValues['state'], city: '', street: '' },
  })

  const query = useAddressSearch(params)
  const online = useOnlineStatus()
  const { data } = query

  const waitingConnection = !data && (query.fetchStatus === 'paused' || (!online && query.isError))
  const loading = !data && !waitingConnection && query.isFetching
  const failed = !waitingConnection && !query.isFetching && query.isError

  return (
    <div>
      <form
        noValidate
        onSubmit={handleSubmit((values) => {
          const same = params !== null && JSON.stringify(values) === JSON.stringify(params)
          if (same && query.isError) void query.refetch()
          setParams(values)
        })}
        className="grid gap-4 sm:grid-cols-[6.5rem_1fr]"
      >
        <SelectField label="UF" error={errors.state?.message} {...register('state')}>
          <UfOptions />
        </SelectField>
        <TextField
          label="Cidade"
          placeholder="Ex.: Porto Alegre"
          autoComplete="address-level2"
          error={errors.city?.message}
          {...register('city')}
        />
        <TextField
          label="Logradouro"
          placeholder="Ex.: Domingos"
          hint="Parte do nome da rua, avenida ou praça, sem o número."
          className="sm:col-span-2"
          error={errors.street?.message}
          {...register('street')}
        />
        <div className="sm:col-span-2">
          <Button type="submit">Buscar endereços</Button>
        </div>
      </form>

      <div className="mt-6" aria-live="polite" aria-busy={loading}>
        {loading && <LoadingPanel label="Buscando endereços..." />}

        {waitingConnection && (
          <StatusPanel tone="offline" title="Você está sem conexão">
            A busca será feita assim que a conexão voltar.
          </StatusPanel>
        )}

        {data && data.length === 0 && (
          <StatusPanel tone="notFound" title="Nenhum endereço encontrado">
            Confira a UF e a grafia da cidade, ou tente outro trecho do logradouro.
          </StatusPanel>
        )}

        {data && data.length > 0 && (
          <section aria-labelledby="titulo-resultados">
            <h3 id="titulo-resultados" className="text-sm font-semibold text-muted">
              {resultCountLabel(data.length)}
              {data.length === 50 && ' (limite do ViaCEP, refine a busca para ver outros)'}
            </h3>
            <ul className="mt-3 divide-y divide-line rounded-md border border-line bg-surface">
              {data.map((address) => (
                <li key={address.cep} className="flex items-center gap-3 px-3 py-2 sm:px-4">
                  <div className="min-w-0 flex-1">
                    <p className="font-medium break-words">
                      {address.street || 'Logradouro não informado'}
                      {address.complement && (
                        <span className="font-normal text-muted"> ({address.complement})</span>
                      )}
                    </p>
                    <p className="text-sm text-muted">
                      {[address.neighborhood, formatCityState(address)].filter(Boolean).join(', ')}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectCep(address.cep)}
                    aria-label={`Consultar o CEP ${formatCep(address.cep)}`}
                    className="min-h-11 rounded-md px-2 font-mono text-sm font-medium tracking-wide text-accent-strong underline decoration-accent/40 underline-offset-4 hover:decoration-accent"
                  >
                    {formatCep(address.cep)}
                  </button>
                  <FavoriteButton
                    compact
                    address={address}
                    active={isFavorite(address.cep)}
                    onToggle={onToggleFavorite}
                  />
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      <div role="alert">
        {failed && (
          <StatusPanel
            tone="error"
            title="Não foi possível buscar agora"
            action={
              <Button variant="secondary" onClick={() => query.refetch()}>
                Tentar novamente
              </Button>
            }
          >
            O ViaCEP não respondeu. Tente de novo em instantes.
          </StatusPanel>
        )}
      </div>
    </div>
  )
}
