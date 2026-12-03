import { formatCep } from '../lib/format'
import type { Address } from '../schemas/address'
import { StarIcon } from './ui/icons'

type FavoriteButtonProps = {
  address: Address
  active: boolean
  onToggle: (address: Address) => void
  compact?: boolean
}

export function FavoriteButton({ address, active, onToggle, compact = false }: FavoriteButtonProps) {
  const cep = formatCep(address.cep)

  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={`Favoritar ${cep}`}
      onClick={() => onToggle(address)}
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-md border text-sm font-semibold transition-colors ${
        compact ? 'min-w-11 px-2' : 'px-4'
      } ${
        active
          ? 'border-accent bg-accent-soft text-accent-strong'
          : 'border-line-strong bg-surface text-ink hover:border-accent hover:text-accent'
      }`}
    >
      <StarIcon filled={active} />
      {!compact && (active ? 'Favorito' : 'Favoritar')}
    </button>
  )
}
