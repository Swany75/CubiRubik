import { applyMoves, FACES, FACE_COLORS, inverseMove, MOVES } from './index.ts'
import type { CubeState, Face, Move } from './index.ts'
import { assertSolvable, CORNERS, EDGES, piecesSolved } from './cubies.ts'
import type { Facelet } from './cubies.ts'

export type PhaseId = 'white-cross' | 'white-corners' | 'second-layer'
export type SolutionPhase = { id: PhaseId; label: string; moves: Move[] }
export type FirstTwoLayersSolution = { phases: SolutionPhase[]; moves: Move[] }

export const isWhiteCrossSolved = (state: CubeState) => piecesSolved(state, EDGES.slice(0, 4))
export const isFirstLayerSolved = (state: CubeState) => isWhiteCrossSolved(state) && piecesSolved(state, CORNERS.slice(0, 4))
export const isFirstTwoLayersSolved = (state: CubeState) => isFirstLayerSolved(state) && piecesSolved(state, EDGES.slice(8))

const invert = (moves: readonly Move[]): Move[] => [...moves].reverse().map(inverseMove)
const sides: Face[] = ['F', 'R', 'B', 'L']
const down: Move[][] = [['D'], ["D'"], ['D2']]
// Each three-turn insertion restores every white cross edge.
export const CORNER_ALGORITHMS: Move[][] = [...down, ...sides.flatMap(side => [side, `${side}'`].flatMap(turn => down.map(setup => [turn as Move, ...setup, inverseMove(turn as Move)])))]

// Reference U R U' R' U' F' U F and its left-hand counterpart,
// conjugated by x2 because the engine's white face is U, not D.
const right: Move[] = ['D', 'R', "D'", "R'", "D'", "B'", 'D', 'B']
const left: Move[] = ["D'", "L'", 'D', 'L', 'D', 'B', "D'", "B'"]
const middleInsertions = sides.flatMap((_, rotation) => [right, left].map(algorithm => algorithm.map(move => {
  const index = sides.indexOf(move[0] as Face)
  return index < 0 ? move : `${sides[(index + rotation) % 4]}${move.slice(1)}` as Move
})))
export const MIDDLE_ALGORITHMS: Move[][] = [...down, ...middleInsertions, ...middleInsertions.map(invert)]

type Table = { distance: Uint8Array; transitions: number[][]; algorithms: Move[][]; goal: number; slots: readonly (readonly Facelet[])[]; targets: number[]; reachable: number }
const tables = new Map<PhaseId, Table>()
const encode = (positions: number[]) => positions.reduce((code, position) => code * 24 + position, 0)
function transition(code: number, map: number[]): number {
  const d = code % 24; code = Math.floor(code / 24)
  const c = code % 24; code = Math.floor(code / 24)
  const b = code % 24; const a = Math.floor(code / 24)
  return ((map[a] * 24 + map[b]) * 24 + map[c]) * 24 + map[d]
}

function buildTable(id: PhaseId): Table {
  const cached = tables.get(id)
  if (cached) return cached
  const slots = id === 'white-corners' ? CORNERS : EDGES
  const targets = id === 'second-layer' ? [8, 9, 10, 11] : [0, 1, 2, 3]
  const algorithms = id === 'white-cross' ? MOVES.map(move => [move]) : id === 'white-corners' ? CORNER_ALGORITHMS : MIDDLE_ALGORITHMS
  const facelets = slots.flat()
  // applyMoves is a color-independent permutation. Unique labels let us derive
  // transitions from the engine instead of maintaining a second move convention.
  const labels = Object.fromEntries(FACES.map(face => [face, Array.from({ length: 9 }, (_, i) => `${face}:${i}`)])) as unknown as CubeState
  const transitions = algorithms.map(algorithm => {
    const moved = applyMoves(labels, algorithm)
    const map = Array<number>(24)
    facelets.forEach(([face, index], destination) => {
      const source = facelets.findIndex(([f, i]) => moved[face][index] === labels[f][i])
      if (source < 0) throw new Error('Transición de pieza inválida')
      map[source] = destination
    })
    return map
  })
  const goal = encode(targets.map(target => target * slots[0].length))
  const distance = new Uint8Array(24 ** 4).fill(255)
  const queue = new Uint32Array(24 ** 4)
  let head = 0, tail = 1
  queue[0] = goal; distance[goal] = 0
  // Exhaust the finite projection of four pieces. Generator sets contain inverses;
  // descending this reverse BFS always terminates, without a search depth cutoff.
  while (head < tail) {
    const current = queue[head++]
    for (const map of transitions) {
      const next = transition(current, map)
      if (distance[next] !== 255) continue
      distance[next] = distance[current] + 1
      queue[tail++] = next
    }
  }
  const table = { distance, transitions, algorithms, goal, slots, targets, reachable: tail }
  tables.set(id, table)
  return table
}

function phaseMoves(state: CubeState, id: PhaseId): Move[] {
  const table = buildTable(id)
  const { slots, targets } = table
  const positions = targets.map(target => {
    const colors = slots[target].map(([face]) => FACE_COLORS[face])
    const slot = slots.findIndex(piece => {
      const actual = piece.map(([face, index]) => state[face][index])
      return colors.every(color => actual.includes(color))
    })
    if (slot < 0) throw new Error('No se encuentra una pieza del cubo')
    const offset = slots[slot].findIndex(([face, index]) => state[face][index] === colors[0])
    return slot * slots[0].length + offset
  })
  let current = encode(positions)
  if (table.distance[current] === 255) throw new Error('El estado no es alcanzable en esta fase')
  const result: Move[] = []
  while (current !== table.goal) {
    const index = table.transitions.findIndex(map => table.distance[transition(current, map)] === table.distance[current] - 1)
    if (index < 0) throw new Error('Tabla de resolución inconsistente')
    result.push(...table.algorithms[index])
    current = transition(current, table.transitions[index])
  }
  return result
}

export function solveWhiteCross(state: CubeState): Move[] {
  assertSolvable(state)
  return isWhiteCrossSolved(state) ? [] : phaseMoves(state, 'white-cross')
}

/** Also establishes the cross if called without that prerequisite. */
export function solveWhiteCorners(state: CubeState): Move[] {
  const cross = solveWhiteCross(state)
  const current = applyMoves(state, cross)
  return [...cross, ...(isFirstLayerSolved(current) ? [] : phaseMoves(current, 'white-corners'))]
}

/** Also establishes the first layer if called directly on an arbitrary cube. */
export function solveSecondLayer(state: CubeState): Move[] {
  const first = solveWhiteCorners(state)
  const current = applyMoves(state, first)
  return [...first, ...(isFirstTwoLayersSolved(current) ? [] : phaseMoves(current, 'second-layer'))]
}

export function solveFirstTwoLayers(state: CubeState): FirstTwoLayersSolution {
  let current = state
  const phases: SolutionPhase[] = []
  const definitions = [
    ['white-cross', 'Cruz blanca', solveWhiteCross, isWhiteCrossSolved],
    ['white-corners', 'Esquinas blancas', solveWhiteCorners, isFirstLayerSolved],
    ['second-layer', 'Segunda capa', solveSecondLayer, isFirstTwoLayersSolved],
  ] as const
  for (const [id, label, solve, achieved] of definitions) {
    const moves = solve(current)
    current = applyMoves(current, moves)
    if (!achieved(current)) throw new Error(`No se ha completado la fase: ${label}`)
    phases.push({ id, label, moves })
  }
  return { phases, moves: phases.flatMap(phase => phase.moves) }
}

/** Coverage of the finite four-piece projections, useful for verification. */
export function solverTableCoverage(): Record<PhaseId, number> {
  return Object.fromEntries((['white-cross', 'white-corners', 'second-layer'] as const).map(id => [id, buildTable(id).reachable])) as Record<PhaseId, number>
}
