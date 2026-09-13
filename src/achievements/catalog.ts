import { CUBE_SKINS, isCubeSkinId } from '../appearance/cube-skins.ts'
import type { CubeSkinId } from '../appearance/cube-skins.ts'

export const ACHIEVEMENT_ORDER = ['cross-white', 'white-corners', 'second-layer', 'yellow-cross', 'yellow-corners', 'orient-corners', 'solved'] as const
export type AchievementId = typeof ACHIEVEMENT_ORDER[number]
export const ACHIEVEMENT_SKINS: Record<AchievementId, CubeSkinId> = {
  'cross-white': 'pastel', 'white-corners': 'metallic', 'second-layer': 'chrome',
  'yellow-cross': 'neon', 'yellow-corners': 'crystal', 'orient-corners': 'wood', solved: 'gold',
}
export const ACHIEVEMENTS = {
  'cross-white': { title: 'Cruz blanca', description: 'Construye la primera cruz y alinea sus colores laterales.', icon: '✦' },
  'white-corners': { title: 'Esquinas blancas', description: 'Completa la primera capa con sus cuatro esquinas.', icon: '◇' },
  'second-layer': { title: 'Segunda capa', description: 'Coloca las cuatro aristas del cinturón central.', icon: '✧' },
  'yellow-cross': { title: 'Cruz amarilla', description: 'Forma la cruz de la última cara.', icon: '＋' },
  'yellow-corners': { title: 'Posicionar esquinas', description: 'Lleva cada esquina amarilla a su lugar.', icon: '⌘' },
  'orient-corners': { title: 'Orientar esquinas', description: 'Gira las esquinas y deja cada cara uniforme.', icon: '✺' },
  solved: { title: 'Cubo resuelto', description: 'Completa las seis fases del método principiante.', icon: '🏆' },
} satisfies Record<AchievementId, { title: string; description: string; icon: string }>

// Legacy finishes remain available as bonus variants of their corresponding reward.
export const SKIN_ACHIEVEMENTS = {
  classic: null, pastel: 'cross-white', metallic: 'white-corners', chrome: 'second-layer',
  neon: 'yellow-cross', crystal: 'yellow-corners', wood: 'orient-corners', gold: 'solved',
  porcelain: 'cross-white', graphite: 'orient-corners',
} satisfies Record<CubeSkinId, AchievementId | null>
export const SKIN_ORDER: CubeSkinId[] = ['classic', ...ACHIEVEMENT_ORDER.map(id => ACHIEVEMENT_SKINS[id]), 'porcelain', 'graphite']

export function isSkinUnlocked(skin: unknown, achievements: readonly string[]): skin is CubeSkinId {
  if (!isCubeSkinId(skin)) return false
  const required = SKIN_ACHIEVEMENTS[skin]
  return required === null || achievements.includes(required)
}

export function availableSkin(skin: unknown, achievements: readonly string[]): CubeSkinId {
  return isSkinUnlocked(skin, achievements) ? skin : 'classic'
}

export function normalizeUnlocks(achievements: readonly string[], skin: unknown) {
  const unlockedAchievements = ACHIEVEMENT_ORDER.filter(id => achievements.includes(id))
  const unlockedSkins = (Object.keys(CUBE_SKINS) as CubeSkinId[]).filter(id => isSkinUnlocked(id, unlockedAchievements))
  return { unlockedAchievements, unlockedSkins, skin: availableSkin(skin, unlockedAchievements) }
}
