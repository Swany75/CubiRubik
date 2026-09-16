import { useSessionStore } from '../../stores/session-store'
import { useCubeStore } from '../../stores/cube-store'
import { MOVES } from '../../cube-engine'
import { SolutionPanel } from './SolutionPanel'

export function UnifiedPanel({ onRestart, onEdit, onOpenRoadmap }: { onRestart: () => void; onEdit: () => void; onOpenRoadmap: () => void }) {
  const mode = useSessionStore(state => state.panelMode)
  const history = useSessionStore(state => state.manualHistory)
  const manualMove = useSessionStore(state => state.manualMove)
  const update = useSessionStore(state => state.update)
  const pending = useCubeStore(state => state.queue.length + (state.active ? 1 : 0))
  const switchMode = (next: 'manual' | 'guided') => {
    if (next === mode) return
    if (next === 'guided') {
      const accepted = window.confirm('Al activar el modo Guiado, este intento dejará de desbloquear logros. ¿Quieres continuar?')
      if (!accepted) return
      update({ panelMode: 'guided', achievementEligible: false })
    }
    else update({ panelMode: 'manual' })
  }
  return <aside className="flex h-full min-h-0 min-w-0 flex-col overflow-hidden rounded-3xl border border-[var(--ink)]/15 bg-[var(--surface)] shadow-sm" aria-label="Panel de movimientos">
    <div className="shrink-0 border-b border-[var(--ink)]/10 p-3"><div className="grid grid-cols-2 gap-1 rounded-xl bg-[var(--subtle)] p-1" role="group" aria-label="Modo de resolución">
      {(['manual', 'guided'] as const).map(value => <button key={value} aria-pressed={mode === value} onClick={() => switchMode(value)} className="rounded-lg px-3 py-2 text-sm aria-pressed:bg-[var(--surface)] aria-pressed:font-semibold">{value === 'manual' ? 'Manual' : 'Guiado'}</button>)}
    </div></div>
    {mode === 'guided' ? <div className="min-h-0 flex-1"><SolutionPanel onRestart={onRestart} onEdit={onEdit} onOpenRoadmap={onOpenRoadmap} /></div> : <div className="flex min-h-0 flex-1 flex-col p-4">
      <h2 className="font-serif text-2xl">Practica a tu ritmo.</h2><p className="mt-2 text-xs text-[var(--muted)]">Haz movimientos manuales y observa cómo avanza tu cubo. Cambiar a Guiado calculará una solución desde aquí y desactivará los logros de este intento.</p>
      <div className="mt-4 grid grid-cols-6 gap-1 overflow-y-auto">{MOVES.map(move => <button key={move} aria-label={`Aplicar ${move}`} onClick={() => manualMove(move)} className="min-h-11 rounded-xl border border-[var(--control-border)] px-2 py-2 font-mono text-sm hover:bg-[var(--selected)]">{move}</button>)}</div>
      <p role="status" className="mt-2 text-xs text-[var(--muted)]">{pending ? `${pending} giros pendientes` : 'Elige cualquier giro para comenzar.'}</p>
      <h3 className="mt-5 shrink-0 text-sm font-semibold">Historial manual · {history.length}</h3>
      <div className="mt-2 min-h-0 flex-1 overflow-y-auto rounded-xl border border-[var(--border)] p-2" aria-label="Historial de movimientos manuales">{history.length ? <div className="flex flex-wrap content-start gap-1">{history.map((move, index) => <span key={index} className="rounded-md border px-2 py-1 font-mono text-xs">{move}</span>)}</div> : <p className="p-2 text-xs text-[var(--muted)]">Todavía no hay movimientos.</p>}</div>
      <button onClick={onRestart} className="mt-4 shrink-0 rounded-xl border border-[var(--ink)]/15 px-3 py-3 text-xs text-[var(--muted)]">Reiniciar · introducir otro cubo</button>
    </div>}
  </aside>
}
