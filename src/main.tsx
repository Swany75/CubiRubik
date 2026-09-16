import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './styles.css'
import './design-system/tokens.css'
import { startPersistence } from './session/persistence'
import { useSessionStore } from './stores/session-store'
import { registerPwa } from './pwa'

try { startPersistence(window.localStorage) }
catch {
  // Keep achievement subscriptions alive even when accessing localStorage throws.
  startPersistence({ getItem: () => null, setItem: () => { throw new Error('Storage unavailable') } })
  useSessionStore.setState({ storageStatus: 'unavailable' })
}
registerPwa()


createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
