import { formatCep, formatCityState, SOURCE_LABELS } from '../lib/format'
import type { Address } from '../schemas/address'
import { FavoriteButton } from './FavoriteButton'

type AddressCardProps = {
  address: Address
  isFavorite: boolean
  onToggleFavorite: (address: Address) => void
}

function Row({ term, value }: { term: string; value: string }) {
  return (
    <div className="grid grid-cols-[7rem_1fr] gap-3 py-2">
      <dt className="text-sm text-muted">{term}</dt>
      <dd className="font-medium break-words">{value || 'Não informado'}</dd>
    </div>
  )
}

export function AddressCard({ address, isFavorite, onToggleFavorite }: AddressCardProps) {
  const fromFallback = address.source === 'brasilapi'

  return (
    <article
      className="overflow-hidden rounded-md border border-line bg-surface"
      aria-label={`Endereço do CEP ${formatCep(address.cep)}`}
    >
      <header className="flex flex-wrap items-end justify-between gap-3 border-b border-dashed border-line-strong bg-accent-soft/60 px-4 py-4 sm:px-5">
        <div>
          <p className="text-xs font-semibold tracking-wider text-muted uppercase">CEP</p>
          <p className="font-mono text-3xl font-medium tracking-wider text-accent-strong">
            {formatCep(address.cep)}
          </p>
        </div>
        <p
          className={`rounded-full border px-3 py-1 text-xs font-semibold ${
            fromFallback
              ? 'border-warn/40 bg-warn-soft text-warn'
              : 'border-accent/30 bg-surface text-accent-strong'
          }`}
        >
          Fonte: {SOURCE_LABELS[address.source]}
        </p>
      </header>

      <dl className="divide-y divide-line px-4 sm:px-5">
        <Row term="Logradouro" value={address.street} />
        {address.complement && <Row term="Complemento" value={address.complement} />}
        <Row term="Bairro" value={address.neighborhood} />
        <Row term="Cidade/UF" value={formatCityState(address)} />
      </dl>

      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-3 sm:px-5">
        <p className="text-sm text-muted">
          {fromFallback
            ? 'O ViaCEP não respondeu. Endereço obtido pela BrasilAPI.'
            : 'Endereço obtido pelo ViaCEP.'}
        </p>
        <FavoriteButton address={address} active={isFavorite} onToggle={onToggleFavorite} />
      </footer>
    </article>
  )
}
