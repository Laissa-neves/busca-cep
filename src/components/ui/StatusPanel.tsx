import type { ReactNode } from 'react'
import { AlertIcon, OfflineIcon, SearchOffIcon } from './icons'

type Tone = 'notFound' | 'error' | 'offline'

const TONES: Record<Tone, { box: string; icon: ReactNode }> = {
  notFound: {
    box: 'border-warn/40 bg-warn-soft text-warn',
    icon: <SearchOffIcon />,
  },
  error: {
    box: 'border-danger/40 bg-danger-soft text-danger',
    icon: <AlertIcon />,
  },
  offline: {
    box: 'border-dashed border-offline/60 bg-offline-soft text-offline',
    icon: <OfflineIcon />,
  },
}

type StatusPanelProps = {
  tone: Tone
  title: string
  children: ReactNode
  action?: ReactNode
}

// Cada estado tem cor, ícone e borda próprios, para não depender só da cor.
export function StatusPanel({ tone, title, children, action }: StatusPanelProps) {
  const { box, icon } = TONES[tone]

  return (
    <div className={`flex gap-3 rounded-md border p-4 ${box}`} data-state={tone}>
      <span className="mt-0.5 shrink-0">{icon}</span>
      <div className="min-w-0">
        <p className="font-semibold">{title}</p>
        <div className="mt-1 text-sm text-ink">{children}</div>
        {action && <div className="mt-3">{action}</div>}
      </div>
    </div>
  )
}

export function LoadingPanel({ label }: { label: string }) {
  return (
    <div className="rounded-md border border-line bg-surface p-4" data-state="loading">
      <p className="flex items-center gap-2 text-sm font-medium text-muted">
        <span
          className="size-4 animate-spin rounded-full border-2 border-line border-t-accent"
          aria-hidden="true"
        />
        {label}
      </p>
      <div className="mt-4 space-y-2.5" aria-hidden="true">
        <div className="h-4 w-1/3 animate-pulse rounded bg-line/70" />
        <div className="h-4 w-2/3 animate-pulse rounded bg-line/70" />
        <div className="h-4 w-1/2 animate-pulse rounded bg-line/70" />
      </div>
    </div>
  )
}
