import type { CSSProperties } from 'react'

export function Celebration({ phase, final = false, onClose, onRoadmap }: { phase: string; final?: boolean; onClose: () => void; onRoadmap: () => void }) {
  return <div className={'celebration ' + (final ? 'celebration-final' : '')} role="dialog" aria-modal="true" aria-label="Logro desbloqueado">
    <div className="celebration-confetti" aria-hidden="true">{Array.from({ length: 18 }, (_, index) => <i key={index} style={{ '--i': index } as CSSProperties} />)}</div>
    <div className="celebration-card"><div className="celebration-trophy" aria-hidden="true">🏆</div><p className="type-caption font-semibold uppercase tracking-[0.2em] text-[var(--accent)]">¡Logro desbloqueado!</p><h2 className="type-title1 mt-2">{phase}</h2><p className="mt-2 text-sm text-[var(--muted)]">Has completado esta fase. Tu camino sigue creciendo.</p><div className="mt-5 flex gap-2"><button onClick={onClose} className="flex-1 rounded-xl border border-[var(--control-border)] px-3 py-3 text-sm">Continuar</button><button onClick={onRoadmap} className="flex-1 rounded-xl bg-[var(--accent)] px-3 py-3 text-sm text-white">Ver roadmap</button></div></div>
  </div>
}
