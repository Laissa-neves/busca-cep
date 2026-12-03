import type { SavedAddress } from '../schemas/storage'
import { CloseIcon } from './ui/icons'

type SavedAddressListProps = {
  addresses: SavedAddress[]
  onRemove: (id: string) => void
}

function firstLine(address: SavedAddress): string {
  const base = `${address.street}, ${address.number}`
  return address.complement ? `${base} - ${address.complement}` : base
}

export function SavedAddressList({ addresses, onRemove }: SavedAddressListProps) {
  return (
    <section aria-labelledby="titulo-cadastrados" className="mt-8 border-t border-line pt-6">
      <h3 id="titulo-cadastrados" className="text-sm font-semibold tracking-wide uppercase">
        Endereços cadastrados
        {addresses.length > 0 && (
          <span className="ml-1.5 font-normal text-muted">({addresses.length})</span>
        )}
      </h3>

      {addresses.length === 0 ? (
        <p className="mt-2 text-sm text-muted">Nenhum endereço cadastrado ainda.</p>
      ) : (
        <ul className="mt-3 divide-y divide-line rounded-md border border-line bg-surface">
          {addresses.map((address) => (
            <li key={address.id} className="flex items-center gap-3 py-2 pr-1 pl-4">
              <div className="min-w-0 flex-1">
                <p className="font-medium break-words">{firstLine(address)}</p>
                <p className="text-sm text-muted">
                  {address.neighborhood}, {address.city}/{address.state}
                  <span className="ml-2 font-mono tracking-wide">{address.cep}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => onRemove(address.id)}
                aria-label={`Remover o endereço ${firstLine(address)}`}
                className="flex size-11 shrink-0 items-center justify-center rounded-md text-muted hover:bg-danger-soft hover:text-danger"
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
