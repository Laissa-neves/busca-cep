import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { useCepQuery } from '../hooks/useCepQuery'
import { useOnlineStatus } from '../hooks/useOnlineStatus'
import { maskCep, onlyDigits } from '../lib/cep'
import { formatCep } from '../lib/format'
import type { Address } from '../schemas/address'
import { cepSearchSchema, type CepSearchValues } from '../schemas/cepSearch'
import { CepNotFoundError } from '../services/errors'
import { AddressCard } from './AddressCard'
import { Button } from './ui/Button'
import { LoadingPanel, StatusPanel } from './ui/StatusPanel'
import { TextField } from './ui/TextField'

export type CepLookupRequest = {
  cep: string
  // Muda a cada envio, para registrar no histórico também as consultas repetidas.
  id: number
}

type CepLookupProps = {
  request: CepLookupRequest | null
  onSearch: (cep: string) => void
  onResolved: (address: Address) => void
  isFavorite: (cep: string) => boolean
  onToggleFavorite: (address: Address) => void
}

export function CepLookup({
  request,
  onSearch,
  onResolved,
  isFavorite,
  onToggleFavorite,
}: CepLookupProps) {
  const cep = request?.cep ?? null
  const requestId = request?.id

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<CepSearchValues>({
    resolver: zodResolver(cepSearchSchema),
    defaultValues: { cep: '' },
  })

  const query = useCepQuery(cep)
  const online = useOnlineStatus()
  const { data, error } = query

  // Mantém o campo igual ao CEP escolhido no histórico ou nos favoritos.
  useEffect(() => {
    if (cep) setValue('cep', maskCep(cep), { shouldValidate: true })
  }, [cep, requestId, setValue])

  useEffect(() => {
    if (data) onResolved(data)
  }, [data, requestId, onResolved])

  const cepField = register('cep')
  const waitingConnection = !data && (query.fetchStatus === 'paused' || (!online && query.isError))
  const loading = !data && !waitingConnection && query.isFetching
  const notFound = !waitingConnection && !query.isFetching && error instanceof CepNotFoundError
  const failed = !waitingConnection && !query.isFetching && query.isError && !notFound

  return (
    <div>
      <form
        noValidate
        onSubmit={handleSubmit((values) => {
          const typed = onlyDigits(values.cep)
          // mesmo CEP não muda a chave da consulta; depois de um erro, é preciso pedir de novo
          if (typed === cep && query.isError) void query.refetch()
          onSearch(typed)
        })}
        className="flex flex-col gap-3 sm:flex-row sm:items-start"
      >
        <TextField
          label="CEP"
          placeholder="00000-000"
          inputMode="numeric"
          autoComplete="postal-code"
          className="sm:w-56"
          inputClassName="font-mono text-lg tracking-wider"
          error={errors.cep?.message}
          {...cepField}
          onChange={(event) => {
            event.target.value = maskCep(event.target.value)
            return cepField.onChange(event)
          }}
        />
        <Button type="submit" className="sm:mt-[1.625rem]">
          Consultar
        </Button>
      </form>

      <div className="mt-6" aria-live="polite">
        {loading && <LoadingPanel label={`Consultando o CEP ${formatCep(cep ?? '')}...`} />}

        {data && (
          <AddressCard
            address={data}
            isFavorite={isFavorite(data.cep)}
            onToggleFavorite={onToggleFavorite}
          />
        )}

        {notFound && (
          <StatusPanel tone="notFound" title="CEP não encontrado">
            Nenhum endereço usa o CEP {formatCep(cep ?? '')}. Confira os números e tente de novo.
          </StatusPanel>
        )}

        {waitingConnection && (
          <StatusPanel tone="offline" title="Você está sem conexão">
            A consulta do CEP {formatCep(cep ?? '')} será feita assim que a conexão voltar.
          </StatusPanel>
        )}

        {!request && (
          <p className="text-sm text-muted">
            Digite os 8 números do CEP. O hífen é colocado automaticamente.
          </p>
        )}
      </div>

      <div role="alert">
        {failed && (
          <StatusPanel
            tone="error"
            title="Não foi possível consultar agora"
            action={
              <Button variant="secondary" onClick={() => query.refetch()}>
                Tentar novamente
              </Button>
            }
          >
            O ViaCEP e a BrasilAPI não responderam. Tente de novo em instantes.
          </StatusPanel>
        )}
      </div>
    </div>
  )
}
