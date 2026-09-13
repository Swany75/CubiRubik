import { useEffect, useState } from 'react'
import { CubeViewer } from './components/cube/CubeViewer'
import { CubeInputWizard } from './components/cube-input/CubeInputWizard'
import { SolutionPanel } from './components/solution/SolutionPanel'
import { useViewerStore } from './stores/viewer-store'
import { useCubeStore } from './stores/cube-store'
import { useSessionStore } from './stores/session-store'
import { applyMoves, createSolvedCube, generateScramble, isSolved } from './cube-engine'
import { Settings } from './components/settings/Settings'
import { NotationGuide } from './components/guide/NotationGuide'
import { DesignSystemShowcase } from './components/design-system/DesignSystemShowcase'
import { RoadmapPage } from './components/achievements/RoadmapPage'

export default function App() {
  const { resolving, panelOpen, theme, playing, guideSeen, update, resetInput } = useSessionStore()
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [guideOpen, setGuideOpen] = useState(!guideSeen)
  const [designOpen, setDesignOpen] = useState(false)
  const [roadmapOpen, setRoadmapOpen] = useState(false)
  const { solution, cursor } = useCubeStore()
  const setResolving = (resolving: boolean) => update({ resolving })
  const setPanelOpen = (panelOpen: boolean) => update({ panelOpen })
  useEffect(() => { document.documentElement.dataset.theme = theme }, [theme])
  const closeGuide = () => { setGuideOpen(false); update({ guideSeen: true }) }
  const [session, setSession] = useState(0)
  const setWhiteDown = useViewerStore(state => state.setWhiteDown)
  const restart = () => {
    useCubeStore.getState().reset()
    setWhiteDown(false)
    resetInput()
    setSession(value => value + 1)
  }
  const randomCube = () => {
    useSessionStore.setState({ playing: false })
    let cube = applyMoves(createSolvedCube(), generateScramble())
    if (isSolved(cube)) cube = applyMoves(cube, ['R'])
    useCubeStore.getState().loadCube(cube)
    update({ draft: cube, step: 0, attempted: false, resolving: true, panelOpen: true })
    setWhiteDown(true)
    setSession(value => value + 1)
    setSettingsOpen(false)
  }
  return <div className="flex h-dvh min-h-0 flex-col overflow-hidden bg-[var(--page)] text-[var(--ink)]">
    <header className="grid shrink-0 grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 border-b border-[var(--ink)]/10 px-4 py-3 lg:grid-cols-[1fr_auto_1fr] lg:px-6">
      <span className="flex items-center gap-2 text-lg font-semibold tracking-tight">
        <span className="grid h-8 w-8 grid-cols-2 gap-1 rounded-lg bg-[var(--accent)] p-2" aria-hidden="true">{[0, 1, 2, 3].map(i => <span key={i} className="rounded-[1px] bg-[var(--page)]" />)}</span>
        <span className="hidden sm:inline">CubiRubik.</span>
      </span>
      <div className="col-span-2 row-start-2 text-center lg:col-span-1 lg:col-start-2 lg:row-start-1">
        <p className="hidden text-[9px] font-semibold tracking-[0.2em] text-[var(--muted)] sm:block">{resolving ? 'OBSERVA · GIRA · AVANZA' : 'OBSERVA · COPIA · COMPRUEBA'}</p>
        <h1 className="font-serif text-lg tracking-tight lg:text-2xl">{resolving ? 'Cada giro, un paso más cerca.' : 'Cada cubo tiene su historia.'}</h1>
        <p className="text-[11px] text-[var(--muted)]">{resolving ? 'Avanza a tu ritmo. Puedes deshacer cualquier movimiento.' : 'Copia los colores del tuyo. Empezamos por el centro blanco.'}</p>
      </div>
      <div className="flex items-center justify-self-end gap-2"><button onClick={() => setRoadmapOpen(open => !open)} className="rounded-xl border border-[var(--ink)]/20 px-3 py-2 text-xs">{roadmapOpen ? 'Cubo' : 'Logros'}</button><button onClick={() => { useSessionStore.setState({ playing: false }); setSettingsOpen(true) }} className="rounded-xl border border-[var(--ink)]/20 px-3 py-2 text-xs">Opciones</button>
      {!roadmapOpen && <button aria-expanded={panelOpen} aria-controls={resolving ? 'solution-panel' : 'color-panel'} onClick={() => setPanelOpen(!panelOpen)} className="justify-self-end rounded-xl border border-[var(--ink)]/20 bg-[var(--surface)] px-3 py-2 text-xs focus-visible:outline-2">
        {panelOpen ? 'Ocultar panel' : 'Mostrar panel'}
      </button>}</div>
    </header>
    {roadmapOpen ? <RoadmapPage onBack={() => setRoadmapOpen(false)} /> : <main className={'relative grid min-h-0 flex-1 gap-3 p-3 lg:gap-4 lg:p-4 ' + (panelOpen ? resolving ? 'lg:grid-cols-[minmax(0,1fr)_380px]' : 'lg:grid-cols-[400px_minmax(0,1fr)]' : 'grid-cols-1')}>
      <div id="color-panel" className={resolving || !panelOpen ? 'hidden' : 'absolute inset-3 z-10 min-h-0 overflow-y-auto overscroll-contain rounded-3xl bg-[var(--surface)] lg:static'}>
        <div className="p-2"><button onClick={randomCube} className="w-full rounded-xl border border-[var(--ink)]/20 px-3 py-2 text-sm">Cubo aleatorio · practicar</button></div>
        <CubeInputWizard key={session} onApplied={() => { setWhiteDown(true); setResolving(true); setPanelOpen(true) }} />
      </div>
      <section className="flex min-h-0 min-w-0 flex-col overflow-hidden rounded-3xl border border-[var(--ink)]/10" aria-label="Vista 3D del cubo">
        <p className="shrink-0 px-3 pt-3 text-center text-xs text-[var(--muted)]">{resolving ? 'Tu cubo · blanco abajo, amarillo arriba' : 'Referencia 3D · tus colores aparecerán al validar'}</p>
        <div className="relative min-h-0 flex-1">
          <div className="cube-glow pointer-events-none absolute inset-0" />
          <CubeViewer key={session} />
        </div>
        <div className="shrink-0 px-3 pb-3 text-center text-[11px] leading-relaxed text-[var(--muted)]">
          <p className="hidden sm:block">Arrastra para girar · Rueda para zoom · Botón derecho para desplazar</p>
          <p className="sm:hidden">Un dedo para girar · Dos para acercar y desplazar</p>
          {resolving && !panelOpen && solution && <div className="mb-2 flex items-center justify-center gap-3"><span>{cursor} / {solution.moves.length} movimientos</span><button disabled={cursor === solution.moves.length} onClick={() => useSessionStore.setState({ playing: !playing })} className="rounded-lg border px-3 py-2 disabled:opacity-35">{playing ? 'Pausa' : '▶ Reproducir'}</button></div>}
          {resolving && <p className="mt-1 text-[10px] text-[var(--muted)]">Notación fija: U = blanco, D = amarillo, F = verde, B = azul, L = naranja, R = rojo.</p>}
        </div>
      </section>
      {resolving && <div id="solution-panel" className={panelOpen ? 'absolute inset-3 z-10 min-h-0 rounded-3xl bg-[var(--surface)] lg:static' : 'hidden'}>
        <SolutionPanel key={session} onRestart={restart} onOpenRoadmap={() => setRoadmapOpen(true)} onEdit={() => { useSessionStore.setState({ playing: false }); setWhiteDown(false); setResolving(false); setPanelOpen(true) }} />
      </div>}
    </main>}
    {settingsOpen && <Settings onClose={() => setSettingsOpen(false)} onGuide={() => { setSettingsOpen(false); setGuideOpen(true) }} onDesignSystem={() => { setSettingsOpen(false); setDesignOpen(true) }} onScramble={randomCube} />}
    {guideOpen && <NotationGuide onClose={closeGuide} />}
    {designOpen && <DesignSystemShowcase onClose={() => setDesignOpen(false)} />}
  </div>
}
