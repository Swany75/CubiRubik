import { create } from 'zustand'

type InstallPrompt = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> }
export const usePwaStore = create<{ prompt: InstallPrompt | null; offlineReady: boolean; error: boolean; installed: boolean }>(() => ({
  prompt: null, offlineReady: false, error: false, installed: false,
}))
export async function installApp() {
  const prompt = usePwaStore.getState().prompt
  if (!prompt) return
  try { await prompt.prompt(); await prompt.userChoice }
  finally { usePwaStore.setState({ prompt: null }) }
}
export function registerPwa() {
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault()
    usePwaStore.setState({ prompt: event as InstallPrompt })
  })
  window.addEventListener('appinstalled', () => usePwaStore.setState({ installed: true, prompt: null }))
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return
  navigator.serviceWorker.register(import.meta.env.BASE_URL + 'sw.js')
    .then(() => navigator.serviceWorker.ready)
    .then(() => usePwaStore.setState({ offlineReady: true }))
    .catch(() => usePwaStore.setState({ error: true }))
}
