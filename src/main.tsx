import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './styles.css'
import './design-system/tokens.css'
import { startPersistence } from './session/persistence'
import { useSessionStore } from './stores/session-store'
import { registerPwa } from './pwa'

try { startPersistence(window.localStorage) }
catch { useSessionStore.setState({ storageStatus: 'unavailable' }) }
registerPwa()


createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
