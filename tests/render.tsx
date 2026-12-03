import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactElement } from 'react'
import App from '../src/App'

export function renderWithQuery(ui: ReactElement) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: Infinity } },
  })
  const user = userEvent.setup()
  const view = render(<QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>)
  return { user, queryClient, ...view }
}

export function renderApp() {
  return renderWithQuery(<App />)
}
