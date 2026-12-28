import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import ErrorBoundary from './components/ErrorBoundary'
import { startPwaUpdates } from './lib/pwaUpdate'
import { initErrorReporting } from './lib/errorReporting'

initErrorReporting()
startPwaUpdates()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
)
