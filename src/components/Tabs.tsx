import { useRef, type KeyboardEvent, type ReactNode } from 'react'

export type TabItem<Id extends string> = {
  id: Id
  label: string
}

type TabsProps<Id extends string> = {
  label: string
  tabs: Array<TabItem<Id>>
  active: Id
  onChange: (id: Id) => void
}

function tabId(id: string): string {
  return `aba-${id}`
}

function panelId(id: string): string {
  return `painel-${id}`
}

export function Tabs<Id extends string>({ label, tabs, active, onChange }: TabsProps<Id>) {
  const refs = useRef(new Map<Id, HTMLButtonElement>())

  function moveTo(index: number) {
    const next = tabs[(index + tabs.length) % tabs.length]
    onChange(next.id)
    refs.current.get(next.id)?.focus()
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const moves: Record<string, number> = {
      ArrowRight: index + 1,
      ArrowLeft: index - 1,
      Home: 0,
      End: tabs.length - 1,
    }
    if (!(event.key in moves)) return
    event.preventDefault()
    moveTo(moves[event.key])
  }

  return (
    <div role="tablist" aria-label={label} className="flex border-b border-line">
      {tabs.map((tab, index) => {
        const selected = tab.id === active
        return (
          <button
            key={tab.id}
            ref={(element) => {
              if (element) refs.current.set(tab.id, element)
              else refs.current.delete(tab.id)
            }}
            type="button"
            role="tab"
            id={tabId(tab.id)}
            aria-selected={selected}
            aria-controls={panelId(tab.id)}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(tab.id)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            className={`-mb-px min-h-12 flex-1 border-b-2 px-2 text-sm font-semibold transition-colors sm:flex-none sm:px-5 ${
              selected
                ? 'border-accent text-accent-strong'
                : 'border-transparent text-muted hover:text-ink'
            }`}
          >
            {tab.label}
          </button>
        )
      })}
    </div>
  )
}

type TabPanelProps = {
  id: string
  active: boolean
  children: ReactNode
}

// Os painéis ficam montados para não perder o que já foi digitado ao trocar de aba.
export function TabPanel({ id, active, children }: TabPanelProps) {
  return (
    <div
      role="tabpanel"
      id={panelId(id)}
      aria-labelledby={tabId(id)}
      hidden={!active}
      className="p-4 sm:p-6"
    >
      {children}
    </div>
  )
}
