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
export const CUBE_SKINS = {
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
export function skinStickerColor(skin: CubeSkinId, color: Color, fallback: string): string {
  const finish: CubeSkin = CUBE_SKINS[skin]
  return finish.stickerColors?.[color] ?? fallback
}
export function isCubeSkinId(value: unknown): value is CubeSkinId {
  return typeof value === 'string' && Object.hasOwn(CUBE_SKINS, value)
}
