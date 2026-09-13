import { useState } from 'react'
import { CUBE_SKINS } from '../../appearance/cube-skins'
import { useSessionStore } from '../../stores/session-store'
import { Modal } from '../settings/Modal'
import { ACHIEVEMENTS, ACHIEVEMENT_ORDER, ACHIEVEMENT_SKINS, isSkinUnlocked } from '../../achievements/catalog'
import type { AchievementId } from '../../achievements/catalog'
import { SkinPicker } from './SkinPicker'

const statusLabel = { completed: 'Completado', available: 'Disponible ahora', locked: 'Bloqueado' }

export function RoadmapPage({ onBack }: { onBack: () => void }) {
  const [selectedId, setSelectedId] = useState<AchievementId | null>(null)
  const [view, setView] = useState<'achievements' | 'skins'>('achievements')
  const unlockedAchievements = useSessionStore(state => state.unlockedAchievements)
  const achievements = ACHIEVEMENT_ORDER.map((id, index) => {
    const completed = unlockedAchievements.includes(id)
    const previous = ACHIEVEMENT_ORDER[index - 1]
    return { ...ACHIEVEMENTS[id], id, reward: ACHIEVEMENT_SKINS[id],
      status: completed ? 'completed' as const : !previous || unlockedAchievements.includes(previous) ? 'available' as const : 'locked' as const,
      requirement: previous ? 'Completa ' + ACHIEVEMENTS[previous].title + '.' : 'Empieza esta fase en el panel de resolución.',
    }
  })
  const completed = achievements.filter(item => item.status === 'completed').length
  const unlocked = achievements.filter(item => isSkinUnlocked(item.reward, unlockedAchievements)).length
  const selected = achievements.find(item => item.id === selectedId)
  return <main className="achievements-page" aria-label="Roadmap de logros">
    <header className="achievements-header">
      <div><p className="type-caption font-semibold uppercase tracking-[0.2em] text-[var(--muted)]">Tu camino</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight lg:text-3xl">Pequeños giros. Grandes logros.</h1>
        <p className="mt-2 text-xs text-[var(--muted)]">Aprende a resolver el cubo a tu ritmo y gana nuevos acabados.</p>
      </div>
      <button onClick={onBack} className="shrink-0 rounded-xl border border-[var(--control-border)] px-3 py-2 text-xs">Volver al cubo</button>
    </header>
    <div className="achievements-tabs" role="group" aria-label="Vistas de logros">
      <button aria-pressed={view === 'achievements'} aria-controls="achievement-panel" onClick={() => setView('achievements')}>Logros</button>
      <button aria-pressed={view === 'skins'} aria-controls="skin-panel" onClick={() => setView('skins')}>Skins</button>
    </div>
    <div className="achievements-columns" data-view={view}>
      <section id="achievement-panel" className="achievement-panel" aria-labelledby="roadmap-title">
        <div className="mb-3 flex items-center justify-between gap-3"><div><h2 id="roadmap-title" className="type-title2">Ruta principiante</h2>
          <p className="mt-1 text-xs text-[var(--muted)]">{completed} de 7 hitos completados</p></div>
          <span className="rounded-full bg-[var(--success-surface)] px-3 py-1 text-xs font-semibold text-[var(--success)]">{Math.round(completed / 7 * 100)}%</span>
        </div>
        <div className="roadmap-path">{achievements.map(item => <button key={item.id} onClick={() => setSelectedId(item.id)} className={'roadmap-node roadmap-' + item.status} aria-label={item.title + ' · ' + statusLabel[item.status]}>
          <span className="roadmap-orb" aria-hidden="true">{item.status === 'locked' ? '🔒' : item.icon}</span>
          <span className="roadmap-copy"><strong>{item.title}</strong><small>{statusLabel[item.status]} · skin {CUBE_SKINS[item.reward].label}</small></span>
        </button>)}</div>
      </section>
      <section id="skin-panel" className="skin-panel" aria-labelledby="wardrobe-title">
        <div className="mb-3"><h2 id="wardrobe-title" className="type-title2">Armario de skins</h2>
          <p className="mt-1 text-xs text-[var(--muted)]">{unlocked} de 7 recompensas · Clásico siempre disponible</p>
        </div>
        <SkinPicker />
        <p className="mt-3 text-xs text-[var(--muted)]">La skin elegida se aplica al cubo y se guarda automáticamente.</p>
      </section>
    </div>
    {selected && <Modal title={selected.title} onClose={() => setSelectedId(null)}><div className="space-y-4">
      <div className={'roadmap-detail-icon roadmap-' + selected.status}>{selected.status === 'locked' ? '🔒' : selected.icon}</div>
      <p className="text-sm text-[var(--muted)]">{selected.description}</p>
      <p className="rounded-xl bg-[var(--subtle)] p-3 text-sm"><strong>{statusLabel[selected.status]}.</strong> {selected.status === 'completed' ? 'Has ganado la skin ' + CUBE_SKINS[selected.reward].label + '.' : selected.status === 'locked' ? selected.requirement : 'Completa esta fase para ganar la skin ' + CUBE_SKINS[selected.reward].label + '.'}</p>
      <button onClick={() => setSelectedId(null)} className="w-full rounded-xl bg-[var(--accent)] px-4 py-3 text-sm text-white">Entendido</button>
    </div></Modal>}
  </main>
}
