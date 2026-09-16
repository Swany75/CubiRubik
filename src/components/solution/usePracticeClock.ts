import { useEffect } from 'react'
import { useCubeStore } from '../../stores/cube-store'
import { useSessionStore } from '../../stores/session-store'

/** UI visibility controls the clock; committed engine moves control completions. */
export function usePracticeClock(guideVisible: boolean) {
  useEffect(() => {
    let suspended = false
    const sync = () => {
      const cube = useCubeStore.getState(), ui = useSessionStore.getState()
      const guidedTurn = cube.active !== null && cube.stepTarget !== null
      const active = guideVisible && !suspended && !document.hidden && !ui.celebrating &&
        (ui.panelMode === 'manual' || !!cube.solution) &&
        (ui.panelOpen || ui.playing || guidedTurn)
      cube.setPracticeActive(active)
    }
    const hide = () => { suspended = true; sync() }
    const show = () => { suspended = false; sync() }
    const unsubscribeCube = useCubeStore.subscribe(sync)
    const unsubscribeUI = useSessionStore.subscribe(sync)
    document.addEventListener('visibilitychange', sync)
    window.addEventListener('pagehide', hide)
    window.addEventListener('pageshow', show)
    const timer = window.setInterval(() => useCubeStore.getState().tickPractice(), 1000)
    sync()
    return () => {
      unsubscribeCube(); unsubscribeUI()
      document.removeEventListener('visibilitychange', sync)
      window.removeEventListener('pagehide', hide)
      window.removeEventListener('pageshow', show)
      window.clearInterval(timer)
      useCubeStore.getState().setPracticeActive(false)
    }
  }, [guideVisible])
}
