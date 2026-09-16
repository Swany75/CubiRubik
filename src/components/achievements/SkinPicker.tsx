import { CUBE_SKINS, BODY_SKIN_IDS, PALETTE_IDS, paletteColor, skinStickerColor } from '../../appearance/cube-skins'
import { ACHIEVEMENTS, isBodySkinUnlocked, isPaletteUnlocked, BODY_SKIN_ACHIEVEMENTS, PALETTE_ACHIEVEMENTS } from '../../achievements/catalog'
import { useSessionStore } from '../../stores/session-store'
import { COLORS } from '../cube/colors'
import { ColorText } from '../cube/ColorSwatch'
import { Icon } from '../ui/Icon'

function Card({ id, kind }: { id: string; kind: 'skin' | 'palette' }) {
  const state = useSessionStore()
  const unlocked = kind === 'skin' ? isBodySkinUnlocked(id, state.unlockedAchievements) : isPaletteUnlocked(id, state.unlockedAchievements)
  const required = kind === 'skin' ? BODY_SKIN_ACHIEVEMENTS[id as keyof typeof BODY_SKIN_ACHIEVEMENTS] : PALETTE_ACHIEVEMENTS[id as keyof typeof PALETTE_ACHIEVEMENTS]
  const finish = CUBE_SKINS[id as keyof typeof CUBE_SKINS]
  const active = kind === 'skin' ? state.appearanceMode === 'skin' && state.skin === id : state.appearanceMode === 'skin' && state.palette === id
  const choose = () => kind === 'skin' ? state.update({ skin: id as never, appearanceMode: 'skin' }) : state.update({ palette: id as never, appearanceMode: 'skin' })
  return <button type="button" data-reward={kind + '-' + id} disabled={!unlocked} aria-pressed={active} onClick={choose} className="skin-card" aria-label={`${kind === 'skin' ? 'Skin' : 'Paleta'} ${finish.label}. ${finish.description}${unlocked ? '' : ' Completa ' + (required ? ACHIEVEMENTS[required].title : '')}`}>
    <span className="skin-thumbnail" aria-hidden="true" style={{ background: finish.preview }}>{(['white', 'yellow', 'green', 'red'] as const).map(color => <i key={color} style={{ background: kind === 'palette' ? paletteColor(id as never, color) ?? COLORS[color] : skinStickerColor(id as never, color, COLORS[color]) }} />)}</span>
    <span className="min-w-0"><strong className="block text-xs"><ColorText>{finish.label}</ColorText></strong><small className="mt-1 flex items-center gap-1 text-[10px] text-[var(--muted)]">{!unlocked ? <><Icon name="lock" /> Completa <ColorText>{required ? ACHIEVEMENTS[required].title : ''}</ColorText></> : active ? '✓ En uso' : 'Desbloqueada · aplicar'}</small></span>
  </button>
}

export function SkinPicker() {
  return <div aria-label="Armario de acabados"><section aria-labelledby="skins-title"><h3 id="skins-title" className="mb-2 text-sm font-semibold">Skins · cuerpo del cubo</h3><div className="skin-picker">{BODY_SKIN_IDS.map(id => <Card key={id} id={id} kind="skin" />)}</div></section><section aria-labelledby="palettes-title" className="mt-5"><h3 id="palettes-title" className="mb-2 text-sm font-semibold">Paletas de colores · pegatinas</h3><div className="skin-picker">{PALETTE_IDS.map(id => <Card key={id} id={id} kind="palette" />)}</div></section></div>
}
