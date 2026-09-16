import { COLORS, COLOR_NAMES } from './colors'
import type { Color } from '../../cube-engine'
import { useSessionStore } from '../../stores/session-store'
import { displayStickerColor } from '../../appearance/custom-colors'
import { availableSkin } from '../../achievements/catalog'

export function ColorSwatch({ color, value, label = COLOR_NAMES[color] }: { color: Color; value?: string; label?: string }) {
  const palette = useSessionStore(state => state.palette)
  const mode = useSessionStore(state => state.appearanceMode)
  const skin = useSessionStore(state => availableSkin(state.skin, state.unlockedAchievements))
  const custom = useSessionStore(state => state.customColors)
  const actual = value ?? displayStickerColor(color, skin, palette, mode, custom)
  return <span role="img" aria-label={label} className="color-swatch" style={{ backgroundColor: actual }} />
}

// Domain labels stay plain strings for accessibility and saved solver plans.
// Only their visual presentation substitutes color adjectives, including inflections.
const names: Record<string, Color | string> = {
  blanco: 'white', blanca: 'white', blancos: 'white', blancas: 'white', amarillo: 'yellow', amarilla: 'yellow', amarillos: 'yellow', amarillas: 'yellow',
  rojo: 'red', roja: 'red', rojos: 'red', rojas: 'red', naranja: 'orange', naranjas: 'orange', azul: 'blue', azules: 'blue', verde: 'green', verdes: 'green',
  negro: '#111111', negra: '#111111', negros: '#111111', negras: '#111111', gris: '#808080', grises: '#808080', dorado: '#d99b28', dorada: '#d99b28', dorados: '#d99b28', doradas: '#d99b28', violeta: '#9173e6', púrpura: '#793d97', turquesa: '#37b9ac', marfil: '#fffff0',
}
const pattern = new RegExp('(?<![\\p{L}])(' + Object.keys(names).join('|') + ')(?![\\p{L}])', 'giu')

export function ColorText({ children }: { children: string }) {
  return <>{children.split(pattern).map((part, index) => names[part.toLowerCase()]
    ? (typeof names[part.toLowerCase()] === 'string' && names[part.toLowerCase()] in COLORS ? <ColorSwatch key={index} color={names[part.toLowerCase()] as Color} label={part} /> : <span key={index} role="img" aria-label={part} className="color-swatch" style={{ backgroundColor: names[part.toLowerCase()] as string }} />)
    : part)}</>
}
