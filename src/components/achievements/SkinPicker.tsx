import { CUBE_SKINS, skinStickerColor } from '../../appearance/cube-skins'
import { ACHIEVEMENTS, availableSkin, isSkinUnlocked, SKIN_ACHIEVEMENTS, SKIN_ORDER } from '../../achievements/catalog'
import { useSessionStore } from '../../stores/session-store'
import { COLORS } from '../cube/colors'

export function SkinPicker() {
  const { skin, unlockedAchievements, update } = useSessionStore()
  const selected = availableSkin(skin, unlockedAchievements)
  return <div className="skin-picker" aria-label="Skins del cubo">
    {SKIN_ORDER.map(id => {
      const finish = CUBE_SKINS[id]
      const unlocked = isSkinUnlocked(id, unlockedAchievements)
      const achievement = SKIN_ACHIEVEMENTS[id]
      const requirement = achievement ? ACHIEVEMENTS[achievement].title : ''
      return <button type="button" key={id} data-skin={id} disabled={!unlocked}
        aria-pressed={selected === id} onClick={() => update({ skin: id })}
        className="skin-card" title={finish.description}>
        <span className="skin-thumbnail" aria-hidden="true" style={{ background: finish.preview }}>
          {(['white', 'yellow', 'green', 'red'] as const).map(color => <i key={color} style={{ background: skinStickerColor(id, color, COLORS[color]), opacity: id === 'crystal' ? 0.6 : id === 'metallic' ? 0.8 : 1, boxShadow: id === 'neon' ? '0 0 6px ' + COLORS[color] : undefined }} />)}
        </span>
        <span className="min-w-0"><strong className="block text-xs">{finish.label}</strong>
          <small className="mt-1 block text-[10px] text-[var(--muted)]">{!unlocked ? <>🔒 Completa {requirement}</> : selected === id ? '✓ En uso' : 'Desbloqueada · aplicar'}</small>
        </span>
      </button>
    })}
  </div>
}
