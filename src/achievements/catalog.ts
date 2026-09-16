import { CUBE_SKINS, isCubeSkinId } from '../appearance/cube-skins.ts'
import type { CubeSkinId } from '../appearance/cube-skins.ts'
import { BODY_SKIN_IDS, isColorPaletteId } from '../appearance/cube-skins.ts'

export const ACHIEVEMENT_ORDER = ['cross-white', 'white-corners', 'second-layer', 'yellow-cross', 'yellow-corners', 'orient-corners', 'solved'] as const
export const TIME_GOALS = [
  { id: 'under-20', minutes: 20 }, { id: 'under-10', minutes: 10 }, { id: 'under-5', minutes: 5 },
] as const
export const COUNT_GOALS = [
  { id: 'solves-1', count: 1 }, { id: 'solves-5', count: 5 }, { id: 'solves-25', count: 25 },
] as const
export const ALL_ACHIEVEMENT_ORDER = [...ACHIEVEMENT_ORDER, ...TIME_GOALS.map(goal => goal.id), ...COUNT_GOALS.map(goal => goal.id)] as const
export type AchievementId = typeof ALL_ACHIEVEMENT_ORDER[number]
export const ACHIEVEMENT_TEST_CODES: Record<AchievementId, string> = {
  'cross-white': 'CUBI-CROSS', 'white-corners': 'CUBI-CORNERS', 'second-layer': 'CUBI-LAYER',
  'yellow-cross': 'CUBI-YELLOW', 'yellow-corners': 'CUBI-POSITION', 'orient-corners': 'CUBI-ORIENT', solved: 'CUBI-SOLVED',
  'under-20': 'CUBI-T20', 'under-10': 'CUBI-T10', 'under-5': 'CUBI-T5',
  'solves-1': 'CUBI-ONE', 'solves-5': 'CUBI-FIVE', 'solves-25': 'CUBI-TWENTYFIVE',
}
export const UNLOCK_ALL_TEST_CODE = 'CUBIRUBIK-VICTOR'
export const RESET_ALL_TEST_CODE = 'CUBI-RESET'
const CODE_TO_REWARDS = new Map<string, readonly AchievementId[]>([
  ...Object.entries(ACHIEVEMENT_TEST_CODES).map(([id, code]) => [code, [id as AchievementId]] as const),
  [UNLOCK_ALL_TEST_CODE, [...ALL_ACHIEVEMENT_ORDER]],
])
export function redeemAchievementCode(value: unknown): AchievementId[] | null {
  if (typeof value !== 'string') return null
  const rewards = CODE_TO_REWARDS.get(value.trim().toUpperCase())
  return rewards ? [...rewards] : null
}
export const ACHIEVEMENT_SKINS: Record<AchievementId, CubeSkinId> = {
  'cross-white': 'pastel', 'white-corners': 'metallic', 'second-layer': 'chrome',
  'yellow-cross': 'neon', 'yellow-corners': 'crystal', 'orient-corners': 'wood', solved: 'gold',
  'under-20': 'copper', 'under-10': 'pearl', 'under-5': 'aurora',
  'solves-1': 'lagoon', 'solves-5': 'amethyst', 'solves-25': 'opal',
}
export const ACHIEVEMENTS = {
  'under-20': { title: 'Menos de 20 minutos', description: 'Completa una guía en menos de 20 minutos de tiempo activo.', icon: '◷' },
  'under-10': { title: 'Menos de 10 minutos', description: 'Completa una guía en menos de 10 minutos de tiempo activo.', icon: '◴' },
  'under-5': { title: 'Menos de 5 minutos', description: 'Completa una guía en menos de 5 minutos de tiempo activo.', icon: '⚡' },
  'solves-1': { title: 'Primera resolución', description: 'Completa una resolución guiada. Cada nuevo cubo es otra oportunidad.', icon: '★' },
  'solves-5': { title: '5 resoluciones', description: 'Completa cinco resoluciones guiadas, a tu ritmo.', icon: '✷' },
  'solves-25': { title: '25 resoluciones', description: 'Completa veinticinco resoluciones guiadas. La práctica suma.', icon: '✹' },
  'cross-white': { title: 'Cruz blanca', description: 'Construye la primera cruz y alinea sus colores laterales.', icon: '✦' },
  'white-corners': { title: 'Esquinas blancas', description: 'Completa la primera capa con sus cuatro esquinas.', icon: '◇' },
  'second-layer': { title: 'Segunda capa', description: 'Coloca las cuatro aristas del cinturón central.', icon: '✧' },
  'yellow-cross': { title: 'Cruz amarilla', description: 'Forma la cruz de la última cara.', icon: '＋' },
  'yellow-corners': { title: 'Posicionar esquinas', description: 'Lleva cada esquina amarilla a su lugar.', icon: '⌘' },
  'orient-corners': { title: 'Orientar esquinas', description: 'Gira las esquinas y deja cada cara uniforme.', icon: '✺' },
  solved: { title: 'Cubo resuelto', description: 'Completa las seis fases del método principiante.', icon: '★' },
} satisfies Record<AchievementId, { title: string; description: string; icon: string }>

// Legacy finishes remain available as bonus variants of their corresponding reward.
export const SKIN_ACHIEVEMENTS = {
  classic: null, pastel: 'cross-white', metallic: 'white-corners', chrome: 'second-layer',
  neon: 'yellow-cross', crystal: 'yellow-corners', wood: 'orient-corners', gold: 'solved',
  porcelain: 'cross-white', graphite: 'orient-corners',
  copper: 'under-20', pearl: 'under-10', aurora: 'under-5', lagoon: 'solves-1', amethyst: 'solves-5', opal: 'solves-25',
} satisfies Record<CubeSkinId, AchievementId | null>
export const SKIN_ORDER: CubeSkinId[] = ['classic', ...ALL_ACHIEVEMENT_ORDER.map(id => ACHIEVEMENT_SKINS[id]), 'porcelain', 'graphite']
export const PALETTE_REWARDS = ['classic', 'pastel', 'metallic', 'neon'] as const
export const BODY_REWARDS = BODY_SKIN_IDS
export const PALETTE_ACHIEVEMENTS: Record<typeof PALETTE_REWARDS[number], AchievementId | null> = { classic: null, pastel: 'cross-white', metallic: 'white-corners', neon: 'yellow-cross' }
export const BODY_SKIN_ACHIEVEMENTS: Record<typeof BODY_REWARDS[number], AchievementId | null> = { classic: null, copper: 'under-20', pearl: 'under-10', aurora: 'under-5', lagoon: 'solves-1', amethyst: 'solves-5', opal: 'solves-25', chrome: 'second-layer', porcelain: 'cross-white', graphite: 'orient-corners', crystal: 'yellow-corners', wood: 'orient-corners', gold: 'solved' }
export function isPaletteUnlocked(palette: unknown, achievements: readonly string[]): boolean { return isColorPaletteId(palette) && (PALETTE_ACHIEVEMENTS[palette === 'custom' ? 'classic' : palette] === null || achievements.includes(PALETTE_ACHIEVEMENTS[palette === 'custom' ? 'classic' : palette]!)) }
export function isBodySkinUnlocked(skin: unknown, achievements: readonly string[]): skin is CubeSkinId { return (BODY_REWARDS as readonly string[]).includes(skin as string) && (BODY_SKIN_ACHIEVEMENTS[skin as typeof BODY_REWARDS[number]] === null || achievements.includes(BODY_SKIN_ACHIEVEMENTS[skin as typeof BODY_REWARDS[number]]!)) }

export function isSkinUnlocked(skin: unknown, achievements: readonly string[]): skin is CubeSkinId {
  if (!isCubeSkinId(skin)) return false
  const required = SKIN_ACHIEVEMENTS[skin]
  return required === null || achievements.includes(required)
}

export function availableSkin(skin: unknown, achievements: readonly string[]): CubeSkinId {
  return isSkinUnlocked(skin, achievements) ? skin : 'classic'
}

export function normalizeUnlocks(achievements: readonly string[], skin: unknown) {
  const unlockedAchievements = ALL_ACHIEVEMENT_ORDER.filter(id => achievements.includes(id))
  const unlockedSkins = (Object.keys(CUBE_SKINS) as CubeSkinId[]).filter(id => isSkinUnlocked(id, unlockedAchievements))
  return { unlockedAchievements, unlockedSkins, skin: availableSkin(skin, unlockedAchievements) }
}

/** Thresholds are checked only against completed runs, never a live timer. */
export function practiceRewards(stats: { completedCount: number; bestMs: number | null }): AchievementId[] {
  return [
    ...TIME_GOALS.filter(goal => stats.completedCount > 0 && stats.bestMs !== null && stats.bestMs < goal.minutes * 60_000).map(goal => goal.id),
    ...COUNT_GOALS.filter(goal => stats.completedCount >= goal.count).map(goal => goal.id),
  ]
}
