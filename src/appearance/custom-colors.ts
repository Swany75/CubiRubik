import type { Color } from '../cube-engine/index.ts'
import { COLORS } from '../components/cube/colors.ts'
import { ALL_ACHIEVEMENT_ORDER, isSkinUnlocked } from '../achievements/catalog.ts'
import { CUBE_SKINS, skinStickerColor, paletteColor } from './cube-skins.ts'
import type { CubeSkinId, ColorPaletteId } from './cube-skins.ts'

export type CustomColors = Record<Color, string>
export type AppearanceMode = 'skin' | 'custom'

/** Skin availability is derived from achievements, never the legacy saved skin list. */
export function canCustomize(achievements: readonly string[]): boolean {
  return ALL_ACHIEVEMENT_ORDER.every(id => achievements.includes(id)) &&
    Object.keys(CUBE_SKINS).every(id => isSkinUnlocked(id, achievements))
}

/** Opaque sRGB only: #RGB, #RRGGBB or rgb(r, g, b), with integer channels. */
export function parseCustomColor(value: unknown): string | null {
  if (typeof value !== 'string') return null
  const text = value.trim()
  if (/^#[\da-f]{6}$/i.test(text)) return text.toLowerCase()
  if (/^#[\da-f]{3}$/i.test(text)) return '#' + [...text.slice(1)].map(char => char + char).join('').toLowerCase()
  const match = /^rgb\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*\)$/i.exec(text)
  if (!match) return null
  const channels = match.slice(1).map(Number)
  return channels.every(channel => channel <= 255) ? '#' + channels.map(channel => channel.toString(16).padStart(2, '0')).join('') : null
}

export function normalizeCustomColors(value: unknown): CustomColors {
  const candidate = value && typeof value === 'object' ? value as Partial<CustomColors> : {}
  return Object.fromEntries((Object.keys(COLORS) as Color[]).map(color => [color, parseCustomColor(candidate[color]) ?? COLORS[color]])) as CustomColors
}

export function normalizeAppearance(mode: unknown, colors: unknown, achievements: readonly string[]) {
  const unlocked = canCustomize(achievements)
  return {
    appearanceMode: mode === 'custom' && unlocked ? 'custom' as const : 'skin' as const,
    customColors: normalizeCustomColors(unlocked ? colors : null),
  }
}

/** Palette follows sticker identities through turns; it never modifies cube-engine state. */
export function displayStickerColor(color: Color, skin: CubeSkinId, paletteOrMode: ColorPaletteId | AppearanceMode, modeOrColors: AppearanceMode | CustomColors, customColorsMaybe?: CustomColors): string {
  const legacy = typeof modeOrColors === 'object'
  const palette = legacy ? 'classic' : paletteOrMode as ColorPaletteId
  const mode = legacy ? paletteOrMode as AppearanceMode : modeOrColors as AppearanceMode
  const customColors = legacy ? modeOrColors as CustomColors : customColorsMaybe!
  return mode === 'custom' ? customColors[color] : paletteColor(palette, color) ?? skinStickerColor(skin, color, COLORS[color])
}
