import { FACES, FACE_COLORS } from './index.ts'
import type { Color, CubeState, Face } from './index.ts'
import { validateCubeInput } from './input.ts'

export type Facelet = readonly [Face, number]
// Cyclic ordering of corner stickers defines twist; the first sticker is U/D.
export const CORNERS: readonly (readonly Facelet[])[] = [
  [['U', 8], ['R', 0], ['F', 2]], [['U', 6], ['F', 0], ['L', 2]],
  [['U', 0], ['L', 0], ['B', 2]], [['U', 2], ['B', 0], ['R', 2]],
  [['D', 2], ['F', 8], ['R', 6]], [['D', 0], ['L', 8], ['F', 6]],
  [['D', 6], ['B', 8], ['L', 6]], [['D', 8], ['R', 8], ['B', 6]],
]
export const EDGES: readonly (readonly Facelet[])[] = [
  [['U', 5], ['R', 1]], [['U', 7], ['F', 1]], [['U', 3], ['L', 1]], [['U', 1], ['B', 1]],
  [['D', 5], ['R', 7]], [['D', 1], ['F', 7]], [['D', 3], ['L', 7]], [['D', 7], ['B', 7]],
  [['F', 5], ['R', 3]], [['F', 3], ['L', 5]], [['B', 5], ['L', 3]], [['B', 3], ['R', 5]],
]

export class InvalidCubeError extends Error {
  constructor(message: string) { super(message); this.name = 'InvalidCubeError' }
}

const signature = (colors: readonly Color[]) => [...colors].sort().join(',')
const parity = (permutation: number[]) => permutation.reduce((sum, value, i) => sum + permutation.slice(i + 1).filter(other => other < value).length, 0) % 2
const positionLabel = (piece: readonly Facelet[]) => piece.map(([face, i]) => `${face} (fila ${Math.floor(i / 3) + 1}, columna ${i % 3 + 1})`).join(' / ')

/** Reject impossible piece sets, mirrored corners, flips, twists and odd swaps. */
export function assertSolvable(state: CubeState): void {
  if (!state || FACES.some(face => !Array.isArray(state[face]) || state[face].length !== 9) || !validateCubeInput(state).valid) {
    throw new InvalidCubeError('Revisa los colores: cada cara necesita 9 pegatinas, 9 de cada color en total y los centros fijos.')
  }
  const read = (pieces: readonly (readonly Facelet[])[]) => {
    const expected = pieces.map(piece => piece.map(([face]) => FACE_COLORS[face]))
    const permutation: number[] = []
    let orientation = 0
    for (const piece of pieces) {
      const colors = piece.map(([face, index]) => state[face][index])
      const identity = expected.findIndex(candidate => signature(candidate) === signature(colors))
      if (identity < 0 || permutation.includes(identity)) throw new InvalidCubeError(`Pieza imposible o repetida. Revisa ${positionLabel(piece)}.`)
      const reference = expected[identity]
      const twist = colors.indexOf(reference[0])
      if (!reference.every((color, i) => colors[(i + twist) % colors.length] === color)) {
        throw new InvalidCubeError(`Esquina con colores invertidos. Revisa ${positionLabel(piece)}.`)
      }
      orientation += twist
      permutation.push(identity)
    }
    return { permutation, orientation }
  }
  const edges = read(EDGES), corners = read(CORNERS)
  if (edges.orientation % 2) throw new InvalidCubeError('Hay una arista volteada. Revisa la orientación de las pegatinas de las aristas en las seis caras.')
  if (corners.orientation % 3) throw new InvalidCubeError('Hay una esquina girada. Revisa la orientación de las pegatinas de las esquinas en las seis caras.')
  if (parity(edges.permutation) !== parity(corners.permutation)) throw new InvalidCubeError('Hay piezas intercambiadas de forma imposible. Revisa las caras y su orientación al introducirlas.')
}

export function piecesSolved(state: CubeState, pieces: readonly (readonly Facelet[])[]): boolean {
  return pieces.every(piece => piece.every(([face, index]) => state[face][index] === FACE_COLORS[face]))
}
