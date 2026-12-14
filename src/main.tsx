import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import { App } from '@ui/App'
import { ErrorBoundary } from '@ui/ErrorBoundary'

const container = document.getElementById('root')
if (!container) {
  throw new Error('Root container #root is missing from index.html')
}

createRoot(container).render(
  <StrictMode>
    {/* A surface that throws shows the crash panel; the run is autosaved, so reload is safe. */}
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
)
