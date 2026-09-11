export const FACES = ['U', 'D', 'F', 'B', 'L', 'R'] as const
export type Face = typeof FACES[number]
export type Color = 'white' | 'yellow' | 'green' | 'blue' | 'orange' | 'red'
export type CubeState = Record<Face, Color[]>
export type Move = `${Face}${'' | "'" | '2'}`
export type Vector = [number, number, number]
export type Axis = 0 | 1 | 2

export const FACE_COLORS: Record<Face, Color> = {
  U: 'white', D: 'yellow', F: 'green', B: 'blue', L: 'orange', R: 'red',
}

// Each face is row-major, viewed from outside. U's top edge touches B;
// D's top edge touches F. x = right, y = up, z = front.
export const FACE_BASIS: Record<Face, { normal: Vector; right: Vector; up: Vector }> = {
  U: { normal: [0, 1, 0], right: [1, 0, 0], up: [0, 0, -1] },
  D: { normal: [0, -1, 0], right: [1, 0, 0], up: [0, 0, 1] },
  F: { normal: [0, 0, 1], right: [1, 0, 0], up: [0, 1, 0] },
  B: { normal: [0, 0, -1], right: [-1, 0, 0], up: [0, 1, 0] },
  L: { normal: [-1, 0, 0], right: [0, 0, 1], up: [0, 1, 0] },
  R: { normal: [1, 0, 0], right: [0, 0, -1], up: [0, 1, 0] },
}

export const MOVES: Move[] = FACES.flatMap((face) => [face, `${face}'`, `${face}2`] as Move[])

export function createSolvedCube(): CubeState {
  return Object.fromEntries(FACES.map((face) => [face, Array<Color>(9).fill(FACE_COLORS[face])])) as CubeState
}

export function isSolved(state: CubeState): boolean {
  return FACES.every((face) => state[face].every((color) => color === FACE_COLORS[face]))
}

export function parseMove(move: string): { face: Face; axis: Axis; layer: number; quarterTurns: number } {
  if (!/^[UDFBLR](2|')?$/.test(move)) throw new Error(`Movimiento inválido: ${move}`)
  const face = move[0] as Face
  const normal = FACE_BASIS[face].normal
  const axis = normal.findIndex((value) => value !== 0) as Axis
  const layer = normal[axis]
  // Clockwise when looking at the face from outside = negative about its normal.
  return { face, axis, layer, quarterTurns: -layer * (move.endsWith('2') ? 2 : move.endsWith("'") ? -1 : 1) }
}

export function inverseMove(move: Move): Move {
  parseMove(move)
  return move.endsWith('2') ? move : move.endsWith("'") ? move[0] as Move : `${move}'` as Move
}

export function stickerPosition(face: Face, index: number): Vector {
  const { normal, right, up } = FACE_BASIS[face]
  return normal.map((value, axis) => value + right[axis] * (index % 3 - 1) + up[axis] * (1 - Math.floor(index / 3))) as Vector
}

function rotate(vector: Vector, axis: Axis, turns: number): Vector {
  let [x, y, z] = vector
  for (let turn = 0; turn < (turns % 4 + 4) % 4; turn++) {
    if (axis === 0) [y, z] = [-z, y]
    else if (axis === 1) [x, z] = [z, -x]
    else [x, y] = [-y, x]
  }
  return [x, y, z]
}

const dot = (a: Vector, b: Vector) => a.reduce((sum, value, i) => sum + value * b[i], 0)

/** Pure permutation: returns new arrays and never mutates the supplied state. */
export function applyMove(state: CubeState, move: Move): CubeState {
  const { axis, layer, quarterTurns } = parseMove(move)
  const next = Object.fromEntries(FACES.map((face) => [face, [...state[face]]])) as CubeState
  for (const face of FACES) {
    for (let index = 0; index < 9; index++) {
      const position = stickerPosition(face, index)
      if (position[axis] !== layer) continue
      const destination = rotate(position, axis, quarterTurns)
      const normal = rotate(FACE_BASIS[face].normal, axis, quarterTurns)
      const target = FACES.find((candidate) => dot(FACE_BASIS[candidate].normal, normal) === 1)!
      const { right, up } = FACE_BASIS[target]
      const targetIndex = (1 - dot(destination, up)) * 3 + dot(destination, right) + 1
      next[target][targetIndex] = state[face][index]
    }
  }
  return next
}

export function applyMoves(state: CubeState, moves: readonly Move[]): CubeState {
  return moves.reduce(applyMove, state)
}

/** Debug scramble, not an official random-state competition scramble. */
export function generateScramble(length = 20): Move[] {
  if (!Number.isInteger(length) || length < 0 || length > 1000) throw new Error('Longitud inválida')
  const sequence: Move[] = []
  for (let i = 0; i < length; i++) {
    const candidates = FACES.filter((face) => face !== sequence.at(-1)?.[0])
    const face = candidates[Math.floor(Math.random() * candidates.length)]
    const suffix = ['', "'", '2'][Math.floor(Math.random() * 3)]
    sequence.push(`${face}${suffix}` as Move)
  }
  return sequence
}
