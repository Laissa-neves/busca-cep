import { useCallback, useState } from 'react'
import { AddressRegistration } from './components/AddressRegistration'
import { AddressSearch } from './components/AddressSearch'
import { CepLookup, type CepLookupRequest } from './components/CepLookup'
import { StoredAddressList } from './components/StoredAddressList'
import { TabPanel, Tabs, type TabItem } from './components/Tabs'
import { OfflineIcon, PinIcon } from './components/ui/icons'
import { useFavorites } from './hooks/useFavorites'
import { useHistory } from './hooks/useHistory'
import { useOnlineStatus } from './hooks/useOnlineStatus'

type TabId = 'cep' | 'endereco' | 'cadastro'

const TABS: Array<TabItem<TabId>> = [
  { id: 'cep', label: 'Por CEP' },
  { id: 'endereco', label: 'Por endereço' },
  { id: 'cadastro', label: 'Cadastro' },
]

const timeFormatter = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
})

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('cep')
  const [request, setRequest] = useState<CepLookupRequest | null>(null)
  const history = useHistory()
  const favorites = useFavorites()
  const online = useOnlineStatus()

  const searchCep = useCallback((cep: string) => {
    setRequest((current) => ({ cep, id: (current?.id ?? 0) + 1 }))
    setActiveTab('cep')
  }, [])

  return (
    <div className="min-h-svh">
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-10 focus:rounded-md focus:bg-surface focus:px-4 focus:py-2 focus:font-semibold"
      >
        Pular para o conteúdo
      </a>

      <div className="postal-stripe h-1.5" aria-hidden="true" />

      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-5 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-md bg-accent text-white">
              <PinIcon width="22" height="22" />
            </span>
            <div>
              <h1 className="text-xl leading-tight font-semibold">Busca CEP</h1>
              <p className="text-sm text-muted">Endereços pelo CEP ou pelo nome da rua</p>
            </div>
          </div>
        </div>
      </header>

      <div role="status">
        {!online && (
          <div className="border-b border-offline/30 bg-offline-soft text-offline">
            <p className="mx-auto flex max-w-6xl items-center gap-2 px-4 py-2.5 text-sm font-medium sm:px-6">
              <OfflineIcon width="18" height="18" className="shrink-0" />
              Sem conexão. O que já foi consultado continua disponível.
            </p>
          </div>
        )}
      </div>

      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-6 sm:px-6 sm:py-8 lg:grid-cols-[minmax(0,1fr)_21rem] lg:items-start lg:gap-8">
        <main id="conteudo" className="rounded-md border border-line bg-surface">
          <Tabs label="Tipo de busca" tabs={TABS} active={activeTab} onChange={setActiveTab} />

          <TabPanel id="cep" active={activeTab === 'cep'}>
            <h2 className="mb-4 text-lg font-semibold">Consultar endereço pelo CEP</h2>
            <CepLookup
              request={request}
              onSearch={searchCep}
              onResolved={history.add}
              isFavorite={favorites.isFavorite}
              onToggleFavorite={favorites.toggle}
            />
          </TabPanel>

          <TabPanel id="endereco" active={activeTab === 'endereco'}>
            <h2 className="mb-4 text-lg font-semibold">Descobrir o CEP pelo endereço</h2>
            <AddressSearch
              onSelectCep={searchCep}
              isFavorite={favorites.isFavorite}
              onToggleFavorite={favorites.toggle}
            />
          </TabPanel>

          <TabPanel id="cadastro" active={activeTab === 'cadastro'}>
            <h2 className="mb-4 text-lg font-semibold">Cadastrar endereço</h2>
            <AddressRegistration />
          </TabPanel>
        </main>

        <aside aria-label="Consultas salvas" className="grid gap-6 sm:grid-cols-2 lg:grid-cols-1">
          <StoredAddressList
            id="favoritos"
            title="Favoritos"
            items={favorites.favorites}
            emptyMessage="Use a estrela de um endereço para guardá-lo aqui."
            clearLabel="Limpar favoritos"
            removeSuffix="dos favoritos"
            onSelect={searchCep}
            onRemove={favorites.remove}
            onClear={favorites.clear}
          />
          <StoredAddressList
            id="historico"
            title="Histórico"
            items={history.entries}
            emptyMessage="As últimas consultas de CEP aparecem aqui."
            clearLabel="Limpar histórico"
            removeSuffix="do histórico"
            onSelect={searchCep}
            onRemove={history.remove}
            onClear={history.clear}
            renderMeta={(entry) => timeFormatter.format(new Date(entry.searchedAt))}
          />
        </aside>
      </div>

      <footer className="mx-auto max-w-6xl px-4 pb-8 text-sm text-muted sm:px-6">
        Dados do ViaCEP, com a BrasilAPI como segunda fonte. Histórico, favoritos e endereços
        cadastrados ficam salvos apenas neste navegador.
      </footer>
    </div>
  )
}
