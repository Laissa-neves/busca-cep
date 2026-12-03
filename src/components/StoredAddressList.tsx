import type { ReactNode } from 'react'
import { formatAddressLine, formatCep } from '../lib/format'
import type { Address } from '../schemas/address'
import { CloseIcon } from './ui/icons'

type StoredAddressListProps<Item extends Address> = {
  id: string
  title: string
  items: Item[]
  emptyMessage: string
  clearLabel: string
  // Texto usado nos rótulos de remoção, ex.: "do histórico".
  removeSuffix: string
  onSelect: (cep: string) => void
  onRemove: (cep: string) => void
  onClear: () => void
  renderMeta?: (item: Item) => ReactNode
}

export function StoredAddressList<Item extends Address>({
  id,
  title,
  items,
  emptyMessage,
  clearLabel,
  removeSuffix,
  onSelect,
  onRemove,
  onClear,
  renderMeta,
}: StoredAddressListProps<Item>) {
  const titleId = `${id}-titulo`

  return (
    <section aria-labelledby={titleId} className="rounded-md border border-line bg-surface">
      <div className="flex min-h-12 items-center justify-between gap-2 border-b border-line px-4">
        <h2 id={titleId} className="text-sm font-semibold tracking-wide uppercase">
          {title}
          {items.length > 0 && <span className="ml-1.5 font-normal text-muted">({items.length})</span>}
        </h2>
        {items.length > 0 && (
          <button
            type="button"
            onClick={onClear}
            className="min-h-11 text-sm font-medium text-muted underline-offset-4 hover:text-danger hover:underline"
          >
            {clearLabel}
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <p className="px-4 py-4 text-sm text-muted">{emptyMessage}</p>
      ) : (
        <ul className="divide-y divide-line">
          {items.map((item) => (
            <li key={item.cep} className="flex items-stretch">
              <button
                type="button"
                onClick={() => onSelect(item.cep)}
                aria-label={`Consultar o CEP ${formatCep(item.cep)}, ${formatAddressLine(item)}`}
                className="min-w-0 flex-1 px-4 py-2.5 text-left hover:bg-accent-soft/60"
              >
                <span className="flex items-baseline justify-between gap-2">
                  <span className="font-mono text-sm font-medium tracking-wide text-accent-strong">
                    {formatCep(item.cep)}
                  </span>
                  {renderMeta && <span className="text-xs text-muted">{renderMeta(item)}</span>}
                </span>
                <span className="mt-0.5 block truncate text-sm text-muted">
                  {formatAddressLine(item)}
                </span>
              </button>
              <button
                type="button"
                onClick={() => onRemove(item.cep)}
                aria-label={`Remover ${formatCep(item.cep)} ${removeSuffix}`}
                className="flex w-11 shrink-0 items-center justify-center text-muted hover:bg-danger-soft hover:text-danger"
              >
                <CloseIcon width="16" height="16" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
