import { FACES, FACE_COLORS } from './index.ts'
import type { Color, CubeState, Face } from './index.ts'

export type CubeDraft = Record<Face, (Color | null)[]>
export type StickerReference = { face: Face; index: number }
export type InputIssue = { kind: 'missing' | 'count' | 'center'; color?: Color; count?: number; stickers: StickerReference[] }
export type InputValidation = { valid: true; cube: CubeState; issues: [] } | { valid: false; issues: InputIssue[] }
export const INPUT_ORDER: Face[] = ['U', 'F', 'R', 'B', 'L', 'D']

export function createCubeDraft(): CubeDraft {
  return Object.fromEntries(FACES.map(face => [face, Array.from({ length: 9 }, (_, i) => i === 4 ? FACE_COLORS[face] : null)])) as CubeDraft
}

export function countEditableColors(draft: CubeDraft): Record<Color, number> {
  const counts = Object.fromEntries(Object.values(FACE_COLORS).map(color => [color, 0])) as Record<Color, number>
  for (const face of FACES) draft[face].forEach((color, index) => {
    if (index !== 4 && color) counts[color]++
  })
  return counts
}

export function paintSticker(draft: CubeDraft, face: Face, index: number, color: Color | null): CubeDraft {
  if (!Number.isInteger(index) || index < 0 || index > 8 || index === 4) return draft
  if (draft[face][index] === color) return draft
  if (color && countEditableColors(draft)[color] >= 8) return draft
  return { ...draft, [face]: draft[face].map((previous, i) => i === index ? color : previous) }
}

/** Checks completeness, fixed/unique centers and counts, not solvability. */
export function validateCubeInput(draft: CubeDraft): InputValidation {
  const issues: InputIssue[] = []
  const colors = Object.values(FACE_COLORS)
  const missing: StickerReference[] = []
  const locations = Object.fromEntries(colors.map(color => [color, [] as StickerReference[]])) as Record<Color, StickerReference[]>
  for (const face of FACES) {
    for (let index = 0; index < 9; index++) {
      const color = draft[face][index]
      if (!color || !colors.includes(color)) missing.push({ face, index })
      else locations[color].push({ face, index })
    }
  }
  if (missing.length) issues.push({ kind: 'missing', stickers: missing })
  const wrongCenters = FACES.filter(face => draft[face][4] !== FACE_COLORS[face])
  const duplicateCenters = FACES.filter(face => FACES.some(other => other !== face && draft[other][4] === draft[face][4]))
  const centers = [...new Set([...wrongCenters, ...duplicateCenters])]
  if (centers.length) issues.push({ kind: 'center', stickers: centers.map(face => ({ face, index: 4 })) })
  for (const color of colors) {
    if (locations[color].length !== 9) issues.push({ kind: 'count', color, count: locations[color].length, stickers: locations[color].filter(sticker => sticker.index !== 4) })
  }
  if (issues.length) return { valid: false, issues }
  return { valid: true, cube: Object.fromEntries(FACES.map(face => [face, [...draft[face]]])) as CubeState, issues: [] }
}
