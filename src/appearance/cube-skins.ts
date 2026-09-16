import type { Color } from '../cube-engine/index.ts'

type Finish = {
  color: string; roughness: number; metalness: number; clearcoat: number
  clearcoatRoughness: number; envMapIntensity: number
  transmission?: number; thickness?: number; ior?: number
  iridescence?: number; iridescenceIOR?: number
}
type CubeSkin = {
  label: string; description: string; preview: string
  stickerColors?: Record<Color, string>
  body: Finish; stickers: Omit<Finish, 'color'> & { emissiveIntensity: number }
}
function milestoneSkin(label: string, description: string, preview: string, color: string, metalness: number, roughness: number, iridescence = 0): CubeSkin {
  return {
    label, description, preview,
    body: { color, metalness, roughness, clearcoat: 1, clearcoatRoughness: 0.1, envMapIntensity: 0.8, iridescence },
    stickers: { metalness: metalness * 0.4, roughness, clearcoat: 1, clearcoatRoughness: 0.15, envMapIntensity: 0.5, emissiveIntensity: 0.04, iridescence },
  }
}
export const CUBE_SKINS = {
  copper: milestoneSkin('Cobre', 'Cobre pulido y esmalte satinado. Menos de 20 minutos.', 'linear-gradient(135deg, #efbc99, #a34d2e, #f7d2b2)', '#b96b45', 0.85, 0.3),
  pearl: milestoneSkin('Nácar', 'Reflejos perlados suaves. Menos de 10 minutos.', 'linear-gradient(135deg, #fff3ee, #d9c9ed, #e9fff6)', '#e9e2df', 0.2, 0.23, 0.4),
  aurora: milestoneSkin('Aurora', 'Marco violeta con reflejos iridiscentes. Menos de 5 minutos.', 'linear-gradient(120deg, #39236c, #9173e6, #62d5c9)', '#5b369c', 0.6, 0.16, 1),
  lagoon: milestoneSkin('Laguna', 'Esmalte turquesa sobre un marco cerámico. Tu primera resolución.', 'linear-gradient(135deg, #153e48, #37b9ac, #acecdf)', '#238b8a', 0.08, 0.28),
  amethyst: milestoneSkin('Amatista', 'Acabado púrpura de brillo mineral. Cinco resoluciones.', 'linear-gradient(135deg, #4d1d63, #c387da, #6f3491)', '#793d97', 0.4, 0.19, 0.3),
  opal: milestoneSkin('Ópalo', 'Marco blanco con destellos multicolor. Veinticinco resoluciones.', 'linear-gradient(135deg, #fffaf0, #f8bbd2, #b2e6f2, #faf4b0)', '#f0ece5', 0.35, 0.12, 1),
  classic: {
    label: 'Clásico', description: 'Plástico negro y colores satinados.',
    preview: 'linear-gradient(135deg, #3b4442, #101615)',
    body: { color: '#171c1c', roughness: 0.62, metalness: 0, clearcoat: 0, clearcoatRoughness: 0.3, envMapIntensity: 0 },
    stickers: { roughness: 0.42, metalness: 0, clearcoat: 0, clearcoatRoughness: 0.3, envMapIntensity: 0, emissiveIntensity: 0 },
  },
  chrome: {
    label: 'Cromado', description: 'Marco de espejo y esmalte brillante.',
    preview: 'linear-gradient(135deg, #333b40, #f5fbff 28%, #737f86 42%, #e8f4ff 60%, #343c43 80%)',
    body: { color: '#a6b3c3', roughness: 0.07, metalness: 1, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 0.8 },
    stickers: { roughness: 0.2, metalness: 0.18, clearcoat: 1, clearcoatRoughness: 0.1, envMapIntensity: 0.18, emissiveIntensity: 0 },
  },
  metallic: {
    label: 'Metalizado', description: 'Aluminio satinado y caras metálicas.',
    preview: 'linear-gradient(115deg, #485463, #b8c4cf 48%, #697b8d)',
    body: { color: '#a9b6c3', roughness: 0.38, metalness: 0.9, clearcoat: 0.25, clearcoatRoughness: 0.3, envMapIntensity: 1.1 },
    stickers: { roughness: 0.34, metalness: 0.65, clearcoat: 0.3, clearcoatRoughness: 0.25, envMapIntensity: 0.95, emissiveIntensity: 0 },
  },
  porcelain: {
    label: 'Porcelana', description: 'Marco marfil y cerámica esmaltada.',
    preview: 'linear-gradient(135deg, #fffef7, #c8c4b8)',
    body: { color: '#f2ead7', roughness: 0.22, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.12, envMapIntensity: 0.15 },
    stickers: { roughness: 0.24, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.12, envMapIntensity: 0.15, emissiveIntensity: 0 },
  },
  graphite: {
    label: 'Grafito', description: 'Acabado mate, suave y sin brillos.',
    preview: 'linear-gradient(135deg, #37393c, #131416)',
    body: { color: '#292a2d', roughness: 1, metalness: 0, clearcoat: 0, clearcoatRoughness: 1, envMapIntensity: 0 },
    stickers: { roughness: 1, metalness: 0, clearcoat: 0, clearcoatRoughness: 1, envMapIntensity: 0, emissiveIntensity: 0 },
  },
  neon: {
    label: 'Neón', description: 'Marco oscuro y colores luminosos.',
    preview: 'linear-gradient(135deg, #132630, #006d8f, #13dabe)',
    body: { color: '#080e17', roughness: 0.45, metalness: 0.45, clearcoat: 0.6, clearcoatRoughness: 0.2, envMapIntensity: 0.4 },
    stickers: { roughness: 0.3, metalness: 0.05, clearcoat: 0.5, clearcoatRoughness: 0.2, envMapIntensity: 0.3, emissiveIntensity: 0.45 },
  },
  pastel: {
    label: 'Pastel', description: 'Acabado suave con colores empolvados.', preview: 'linear-gradient(135deg, #ffd6e7, #bce9ff, #d7f5c8)',
    stickerColors: { white: '#fff9f5', yellow: '#f8e7a0', red: '#f2a6b3', orange: '#ffc49b', green: '#a6dab8', blue: '#a6c9f5' },
    body: { color: '#fff7fb', roughness: 0.32, metalness: 0, clearcoat: 0.8, clearcoatRoughness: 0.18, envMapIntensity: 0.12 },
    stickers: { roughness: 0.35, metalness: 0, clearcoat: 0.65, clearcoatRoughness: 0.2, envMapIntensity: 0.12, emissiveIntensity: 0.03 },
  },
  crystal: {
    label: 'Cristal', description: 'Brillo translúcido inspirado en vidrio tallado.', preview: 'linear-gradient(135deg, #d8f7ff, #9ec6ff, #f3ddff)',
    body: { color: '#d9efff', roughness: 0.08, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 0.9, transmission: 0.88, thickness: 0.5, ior: 1.45 },
    stickers: { roughness: 0.12, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 0.45, emissiveIntensity: 0.04, transmission: 0.35, thickness: 0.08, ior: 1.45 },
  },
  wood: {
    label: 'Madera', description: 'Acabado cálido y mate inspirado en nogal.', preview: 'linear-gradient(135deg, #e0a46b, #8b4f2d, #d08a50)',
    body: { color: '#6f3d25', roughness: 0.92, metalness: 0, clearcoat: 0.05, clearcoatRoughness: 0.8, envMapIntensity: 0.05 },
    stickers: { roughness: 0.78, metalness: 0, clearcoat: 0.1, clearcoatRoughness: 0.7, envMapIntensity: 0.05, emissiveIntensity: 0 },
  },
  gold: {
    label: 'Dorado holográfico', description: 'Recompensa final con brillo dorado iridiscente.', preview: 'linear-gradient(135deg, #fff2a6, #d99b28, #fff8d2, #a66b12)',
    body: { color: '#c58a1c', roughness: 0.16, metalness: 0.95, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 1.25, iridescence: 0.65, iridescenceIOR: 1.3 },
    stickers: { roughness: 0.16, metalness: 0.72, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 0.9, emissiveIntensity: 0.16, iridescence: 0.5, iridescenceIOR: 1.3 },
  },
} satisfies Record<string, CubeSkin>
export type CubeSkinId = keyof typeof CUBE_SKINS
export const PALETTE_IDS = ['classic', 'pastel', 'metallic', 'neon'] as const
export type ColorPaletteId = typeof PALETTE_IDS[number] | 'custom'
export const BODY_SKIN_IDS = ['classic', 'copper', 'pearl', 'aurora', 'lagoon', 'amethyst', 'opal', 'chrome', 'porcelain', 'graphite', 'crystal', 'wood', 'gold'] as const satisfies readonly CubeSkinId[]
export function isColorPaletteId(value: unknown): value is ColorPaletteId {
  return value === 'custom' || (typeof value === 'string' && (PALETTE_IDS as readonly string[]).includes(value))
}
export function paletteColor(palette: ColorPaletteId, color: Color): string | null {
  if (palette === 'custom' || palette === 'classic') return null
  if (palette === 'pastel') return CUBE_SKINS.pastel.stickerColors?.[color] ?? null
  if (palette === 'metallic') return { white: '#dfe8f0', yellow: '#d7b84a', red: '#b9424e', orange: '#c66b32', green: '#3d9b79', blue: '#4e78b5' }[color]
  return { white: '#e8ffff', yellow: '#f5ed42', red: '#ff3c68', orange: '#ff8b32', green: '#39ffd0', blue: '#42a6ff' }[color]
}
export function skinStickerColor(skin: CubeSkinId, color: Color, fallback: string): string {
  const finish: CubeSkin = CUBE_SKINS[skin]
  return finish.stickerColors?.[color] ?? fallback
}
export function isCubeSkinId(value: unknown): value is CubeSkinId {
  return typeof value === 'string' && Object.hasOwn(CUBE_SKINS, value)
}
