import { FACE_BASIS, FACE_COLORS, FACES } from './index.ts'
import type { Color, Face, Vector } from './index.ts'

export type InputOrientation = Record<'top' | 'bottom' | 'left' | 'right' | 'back', Color>

// Fixed physical grip for the last screen. The engine's D basis stays unchanged.
const YELLOW_ORIENTATION: InputOrientation = {
  top: 'orange', bottom: 'red', left: 'blue', right: 'green', back: 'white',
}

export function inputOrientation(face: Face): InputOrientation {
  if (face === 'D') return { ...YELLOW_ORIENTATION }
  const { up, right, normal } = FACE_BASIS[face]
  const center = (direction: Vector, sign = 1): Color => {
    const adjacent = FACES.find(candidate => FACE_BASIS[candidate].normal.every((value, axis) => value === sign * direction[axis]))!
    return FACE_COLORS[adjacent]
  }
  return { top: center(up), bottom: center(up, -1), left: center(right, -1), right: center(right), back: center(normal, -1) }
}

// Clockwise presentation of the canonical D array: top now touches orange.
const YELLOW_DISPLAY_INDICES = [6, 3, 0, 7, 4, 1, 8, 5, 2] as const

/** Convert a visible row/column to the engine index for reading AND painting. */
export function inputStickerIndex(face: Face, displayIndex: number): number {
  return face === 'D' ? YELLOW_DISPLAY_INDICES[displayIndex] : displayIndex
}

/** Validation references are canonical; report them in the visible grid. */
export function inputDisplayIndex(face: Face, engineIndex: number): number {
  return face === 'D' ? YELLOW_DISPLAY_INDICES.findIndex(index => index === engineIndex) : engineIndex
}
