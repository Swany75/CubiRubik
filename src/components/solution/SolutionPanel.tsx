import { useEffect, useRef, useState } from 'react'
import type { ResolutionPlan } from '../../cube-engine/methods'
import { useCubeStore } from '../../stores/cube-store'
import { useSessionStore } from '../../stores/session-store'
import { Celebration } from '../achievements/Celebration'
import { achievementsReached, unlockAchievement } from '../../achievements/progress'
import { ACHIEVEMENTS } from '../../achievements/catalog'
import { useShallow } from 'zustand/react/shallow'
import { PracticeStatus } from './PracticeStatus'
import { ColorText } from '../cube/ColorSwatch'

export function SolutionPanel({ onRestart, onEdit, onOpenRoadmap }: { onRestart: () => void; onEdit: () => void; onOpenRoadmap: () => void }) {
  const { solution, cursor, active, revision, stepTarget, nextStep, previousStep } = useCubeStore(useShallow(state => ({ solution: state.solution, cursor: state.cursor, active: state.active, revision: state.revision, stepTarget: state.stepTarget, nextStep: state.nextStep, previousStep: state.previousStep })))
  const { playing, speed, methodId, hideMoves, achievementEligible, update } = useSessionStore()
  const [error, setError] = useState('')
  const [retry, setRetry] = useState(0)
  const list = useRef<HTMLDivElement>(null)
  const current = useRef<HTMLSpanElement>(null)
  const previousProgress = useRef({ solution, cursor })
  const [celebration, setCelebration] = useState('')
  const [celebrationFinal, setCelebrationFinal] = useState(false)

  useEffect(() => {
    useSessionStore.setState({ celebrating: !!celebration, ...(celebration ? { playing: false } : {}) })
    return () => { useSessionStore.setState({ celebrating: false }) }
  }, [celebration])

  useEffect(() => {
    const snapshot = useCubeStore.getState()
    if (snapshot.solution || snapshot.active) return
    setError('')
    let cancelled = false
    let worker: Worker | undefined
    try {
      worker = new Worker(new URL('../../cube-engine/solver.worker.ts', import.meta.url), { type: 'module' })
      worker.onmessage = (event: MessageEvent<{ solution?: ResolutionPlan; error?: string }>) => {
        worker?.terminate()
        if (cancelled) return
        if (event.data.error) { setError(event.data.error); return }
        if (!event.data.solution || !useCubeStore.getState().installSolution(event.data.solution, snapshot.revision)) {
          setError('El cubo ha cambiado durante el cálculo. Vuelve a calcular la solución.')
        }
      }
      worker.onerror = () => { worker?.terminate(); if (!cancelled) setError('No se ha podido calcular la solución. Inténtalo de nuevo.') }
      worker.postMessage({ cube: snapshot.cube, methodId })
    } catch { setError('No se ha podido iniciar el cálculo. Inténtalo de nuevo.') }
    return () => { cancelled = true; worker?.terminate() }
  }, [retry, methodId, solution, active, revision])

  const total = solution?.moves.length ?? 0
  const done = !!solution && cursor === total && !active
  const highlighted = stepTarget !== null && stepTarget < cursor ? stepTarget : cursor
  let offset = 0
  const phases = solution?.phases.map((phase, index) => {
    const start = offset
    offset += phase.moves.length
    return { ...phase, index, start, end: offset }
  }) ?? []
  const phaseIndex = done ? phases.length - 1 : phases.findIndex(phase => highlighted >= phase.start && highlighted < phase.end)

  useEffect(() => {
    const previous = previousProgress.current
    previousProgress.current = { solution, cursor }
    if (!solution || previous.solution !== solution) return
    if (!achievementEligible) return
    for (const id of achievementsReached(solution, previous.cursor, cursor)) {
      if (unlockAchievement(id)) {
        setCelebration(ACHIEVEMENTS[id].title)
        setCelebrationFinal(id === 'solved')
      }
    }
  }, [cursor, solution, achievementEligible])

  useEffect(() => {
    if (!list.current || !current.current) return
    const container = list.current.getBoundingClientRect(), item = current.current.getBoundingClientRect()
    if (item.top < container.top || item.bottom > container.bottom) list.current.scrollTop += item.top - container.top - container.height / 2
  }, [highlighted, solution, hideMoves])

  useEffect(() => {
    if (!playing) return
    if (!solution || done) { useSessionStore.setState({ playing: false }); return }
    if (active) return
    const timer = window.setTimeout(nextStep, 350 / speed)
    return () => window.clearTimeout(timer)
  }, [playing, solution, done, active, cursor, speed, nextStep])

  useEffect(() => {
    const pause = () => { if (document.hidden) useSessionStore.setState({ playing: false }) }
    document.addEventListener('visibilitychange', pause)
    return () => { document.removeEventListener('visibilitychange', pause); useSessionStore.setState({ playing: false }) }
  }, [])

  return <><aside className="flex h-full min-h-0 min-w-0 flex-col overflow-y-auto overscroll-contain rounded-3xl border border-[var(--ink)]/15 bg-[var(--surface)] shadow-sm" aria-label="Resolución paso a paso">
    <div className="shrink-0 border-b border-[var(--ink)]/10 p-4">
      <p className="mb-2 text-[10px] font-semibold tracking-[0.2em] text-[var(--muted)]">TU GUÍA · {solution?.phases.length ?? '…'} FASES</p>
      <h2 className="font-serif text-2xl">Un movimiento a la vez.</h2>
      <PracticeStatus />
      <label className="mt-3 flex items-center gap-2 text-sm"><input type="checkbox" checked={hideMoves} onChange={event => update({ hideMoves: event.target.checked })} className="h-5 w-5" />Ocultar movimientos</label>
      <p role="status" className="mt-3 text-sm text-[var(--muted)]">{error ? 'Revisa tu cubo' : !solution ? 'Preparando tu solución…' : done ? total ? 'Cubo resuelto · ¡Has completado todas las fases!' : 'Tu cubo ya está resuelto. No necesita movimientos.' : `Movimiento ${highlighted + 1} de ${total} · Fase ${phaseIndex + 1} de ${phases.length}`}</p>
      {solution && <><progress className="mt-3 h-1.5 w-full accent-[var(--accent)]" max={Math.max(total, 1)} value={total ? cursor : 1} aria-label="Progreso de resolución" /><p className="mt-1 text-xs text-[var(--muted)]">{cursor} de {total} movimientos completados · Total: {total}</p></>}
    </div>
    {error && <div className="p-5"><p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm text-rose-900"><ColorText>{error}</ColorText></p><div className="mt-3 flex gap-3 text-sm"><button className="underline" onClick={onEdit}>Corregir colores</button><button className="underline" onClick={() => { setError(''); setRetry(value => value + 1) }}>Reintentar cálculo</button></div></div>}
    <div ref={list} className="min-h-24 flex-1 overflow-y-auto overscroll-contain px-4" aria-label="Fases y movimientos">
      {phases.map(phase => <section key={phase.id} className="border-b border-[var(--ink)]/10 py-4 last:border-0" aria-label={`${phase.index + 1}. ${phase.label}`}>
        <h3 className={`text-sm font-semibold ${phase.index === phaseIndex && !done ? 'text-[var(--accent-ink)]' : 'text-[var(--muted)]'}`}>{phase.index + 1}. <ColorText>{phase.label}</ColorText><span className="ml-2 text-xs font-normal">{cursor >= phase.end ? '✓' : `${phase.moves.length} mov.`}</span></h3>
        {phase.moves.length === 0 ? <p className="mt-2 text-xs text-[var(--muted)]">Ya completada en tu cubo inicial.</p> : hideMoves ? <p className="mt-2 text-xs text-[var(--muted)]">Notación oculta · {Math.max(0, Math.min(cursor - phase.start, phase.moves.length))} de {phase.moves.length} giros completados</p> : <div className="mt-3 flex flex-wrap gap-1.5">
          {phase.moves.map((move, i) => {
            const index = phase.start + i, selected = index === highlighted && !done
            return <span key={index} ref={selected ? current : undefined} aria-current={selected ? 'step' : undefined} aria-label={`Movimiento ${index + 1}: ${move}`} className={`rounded-md border px-2.5 py-1.5 font-mono text-sm ${selected ? 'border-[var(--accent)] bg-[var(--accent)] text-white ring-2 ring-[var(--accent)]/20' : index < cursor ? 'border-[var(--soft)] bg-[var(--selected)] text-[var(--muted)]' : 'border-[var(--ink)]/10 bg-[var(--surface)] text-[var(--muted)]'}`}>{move}</span>
          })}
        </div>}
      </section>)}
    </div>
    <div className="shrink-0 border-t border-[var(--ink)]/10 p-4">
      <div className="mb-3 flex items-center gap-3">
        <button disabled={!solution || done} onClick={() => useSessionStore.setState({ playing: !playing })} className="rounded-xl border border-[var(--ink)]/20 px-3 py-2 text-sm disabled:opacity-35">{playing ? 'Pausa' : '▶ Reproducir'}</button>
        <label className="ml-auto text-xs">Velocidad <select aria-label="Velocidad" value={speed} onChange={event => update({ speed: Number(event.target.value) })} className="rounded-lg border p-1">
          {[0.5, 1, 1.5, 2].map(value => <option key={value} value={value}>{value}×</option>)}
        </select></label>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <button disabled={!solution || playing || !!active || cursor === 0} onClick={previousStep} className="rounded-xl border border-[var(--ink)]/20 px-3 py-3 text-sm disabled:opacity-35">← Anterior</button>
        <button disabled={!solution || playing || !!active || cursor === total} onClick={nextStep} className="rounded-xl bg-[var(--accent)] px-3 py-3 text-sm text-white disabled:opacity-35">Siguiente →</button>
      </div>
      <p className="mt-2 min-h-4 text-center text-xs text-[var(--muted)]">{active ? hideMoves ? 'Girando…' : `Girando ${active.move}…` : done ? 'Puedes retroceder para repasar.' : 'Pausa termina el giro actual. El resaltado es el siguiente.'}</p>
      <button onClick={onRestart} className="mt-4 w-full rounded-xl border border-[var(--ink)]/15 px-3 py-3 text-xs text-[var(--muted)]">Reiniciar · introducir otro cubo</button>
    </div>
  </aside>{celebration && <Celebration phase={celebration} final={celebrationFinal} onClose={() => setCelebration('')} onRoadmap={() => { setCelebration(''); onOpenRoadmap() }} />}</>
}
