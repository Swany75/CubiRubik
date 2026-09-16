import { useCubeStore } from '../../stores/cube-store'
import { formatPracticeTime } from '../../achievements/practice'

export function PracticeStatus() {
  const practice = useCubeStore(state => state.practice)
  const ticking = useCubeStore(state => state.practiceTick !== null)
  const run = practice.run
  const label = run?.completed ? 'Finalizado' : !run?.started ? 'Empieza con el primer giro' : ticking ? 'En curso' : 'En pausa'
  return <div className="mt-2 rounded-xl bg-[var(--subtle)] px-3 py-2 text-xs text-[var(--muted)]" aria-label="Estadísticas de resolución">
    <p>Tiempo activo: <span role="timer" aria-live="off" className="font-mono tabular-nums">{formatPracticeTime(run?.elapsedMs ?? 0)}</span> · {label}</p>
    <p className="mt-1">{practice.completedCount} resoluciones completadas{practice.bestMs !== null ? ` · Mejor: ${formatPracticeTime(practice.bestMs)}` : ''}</p>
    {run?.started && !run.timingEligible && <p className="mt-1">Sesión anterior: cuenta para práctica, sin premio de tiempo porque falta el inicio.</p>}
  </div>
}
