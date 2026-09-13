import { applyMoves, FACE_COLORS, inverseMove, isSolved } from './index.ts'
import type { CubeState, Move } from './index.ts'
import { CORNERS, EDGES, piecesSolved } from './cubies.ts'
import { isFirstTwoLayersSolved, solveFirstTwoLayers, solveSecondLayer } from './solver.ts'
import type { SolutionPhase } from './solver.ts'

// x2 maps the reference yellow-up notation U,D,F,B to engine D,U,B,F.
// Yellow is D in the stored state; the viewer already displays it on top.
export const YELLOW_CROSS_ALGORITHM: Move[] = ['B', 'R', 'D', "R'", "D'", "B'"]
export const YELLOW_EDGE_SWAP: Move[] = ['R', 'D', "R'", 'D', 'R', 'D2', "R'", 'D']
export const YELLOW_CORNER_CYCLE: Move[] = ['D', 'R', "D'", "L'", 'D', "R'", "D'", 'L']
export const YELLOW_CORNER_TWIST: Move[] = ["R'", "U'", 'R', 'U']
const setups: Move[][] = [[], ['D'], ['D2'], ["D'"]]
const inverse = (moves: Move[]) => [...moves].reverse().map(inverseMove)
const yellowEdges = EDGES.slice(4, 8)
const yellowCorners = CORNERS.slice(4)

export type YellowCrossPattern = 'punto' | 'línea' | 'L' | 'cruz'
export function recognizeYellowCross(state: CubeState): YellowCrossPattern {
  const positions = [1, 3, 5, 7].filter(index => state.D[index] === 'yellow')
  if (positions.length === 4) return 'cruz'
  if (positions.length === 0) return 'punto'
  if (positions.length !== 2) throw new Error('Patrón de aristas amarillas imposible')
  return positions[0] + positions[1] === 8 ? 'línea' : 'L'
}
export function countPlacedYellowCorners(state: CubeState): number {
  return yellowCorners.filter(piece => {
    const colors = piece.map(([face, index]) => state[face][index])
    return piece.every(([face]) => colors.includes(FACE_COLORS[face]))
  }).length
}
export const isYellowCrossSolved = (state: CubeState) => isFirstTwoLayersSolved(state) && piecesSolved(state, yellowEdges)
export const areYellowCornersPlaced = (state: CubeState) => isYellowCrossSolved(state) && countPlacedYellowCorners(state) === 4

// Each key describes exactly the pattern relevant to this subphase. Full cube
// representatives carry the other pieces along without adding them to the search.
function matchPattern(state: CubeState, key: (cube: CubeState) => string, goal: (cube: CubeState) => boolean, algorithms: Move[][]): Move[] {
  const queue = [{ state, moves: [] as Move[] }]
  const seen = new Set([key(state)])
  for (let head = 0; head < queue.length; head++) {
    const current = queue[head]
    if (goal(current.state)) return current.moves
    for (const algorithm of algorithms) {
      const next = applyMoves(current.state, algorithm)
      const pattern = key(next)
      if (seen.has(pattern)) continue
      seen.add(pattern)
      queue.push({ state: next, moves: [...current.moves, ...algorithm] })
    }
  }
  throw new Error('No se reconoce un patrón válido de última capa')
}

/** Forms the cross AND aligns its four side stickers with their centers. */
export function solveYellowCross(state: CubeState): Move[] {
  const previous = solveSecondLayer(state)
  let current = applyMoves(state, previous)
  recognizeYellowCross(current)
  const orient = matchPattern(current,
    cube => [1, 3, 5, 7].map(i => cube.D[i] === 'yellow' ? '1' : '0').join(''),
    cube => recognizeYellowCross(cube) === 'cruz',
    setups.map(setup => [...setup, ...YELLOW_CROSS_ALGORITHM]))
  current = applyMoves(current, orient)
  const align = matchPattern(current,
    cube => yellowEdges.map(piece => piece.map(([face, index]) => cube[face][index]).join(',')).join('|'),
    isYellowCrossSolved,
    [...setups.slice(1), ...setups.map(setup => [...setup, ...YELLOW_EDGE_SWAP])])
  return [...previous, ...orient, ...align]
}

/** Conjugating the corner cycle keeps the aligned yellow edges fixed. */
export function permuteYellowCorners(state: CubeState): Move[] {
  const previous = solveYellowCross(state)
  const current = applyMoves(state, previous)
  const moves = matchPattern(current,
    cube => yellowCorners.map(piece => piece.map(([face, index]) => cube[face][index]).sort().join(',')).join('|'),
    areYellowCornersPlaced,
    setups.map(setup => [...setup, ...YELLOW_CORNER_CYCLE, ...inverse(setup)]))
  return [...previous, ...moves]
}

export function orientYellowCorners(state: CubeState): Move[] {
  const previous = permuteYellowCorners(state)
  let current = applyMoves(state, previous)
  if (isSolved(current)) return previous
  const moves: Move[] = []
  const execute = (algorithm: Move[]) => { current = applyMoves(current, algorithm); moves.push(...algorithm) }
  // Work on DRB (the reference URF after x2), completing every four-turn block.
  // Lower layers may look displaced until all four corners have been processed.
  for (let corner = 0; corner < 4; corner++) {
    let repeats = 0
    while (current.D[8] !== 'yellow') {
      if (repeats++ === 6) throw new Error('Orientación de esquina inconsistente')
      execute(YELLOW_CORNER_TWIST)
    }
    execute(['D'])
  }
  const adjustment = setups.find(setup => isSolved(applyMoves(current, setup)))
  if (!adjustment) throw new Error('La orientación final no ha resuelto el cubo')
  execute(adjustment)
  return [...previous, ...moves]
}

export type FullSolutionPhase = Omit<SolutionPhase, 'id'> & {
  id: SolutionPhase['id'] | 'yellow-cross' | 'yellow-corner-permutation' | 'yellow-corner-orientation'
  pattern?: string
}
export type CubeSolution = { phases: FullSolutionPhase[]; moves: Move[] }

export function solveCube(state: CubeState): CubeSolution {
  const first = solveFirstTwoLayers(state)
  const phases: FullSolutionPhase[] = [...first.phases]
  let current = applyMoves(state, first.moves)
  const definitions = [
    ['yellow-cross', 'Cruz amarilla', solveYellowCross, isYellowCrossSolved, (cube: CubeState) => recognizeYellowCross(cube)],
    ['yellow-corner-permutation', 'Colocar esquinas amarillas', permuteYellowCorners, areYellowCornersPlaced, (cube: CubeState) => `${countPlacedYellowCorners(cube)} esquinas colocadas`],
    ['yellow-corner-orientation', 'Orientar esquinas amarillas', orientYellowCorners, isSolved, (cube: CubeState) => `${[0, 2, 6, 8].filter(i => cube.D[i] !== 'yellow').length} esquinas por orientar`],
  ] as const
  for (const [id, label, solve, achieved, recognize] of definitions) {
    const pattern = recognize(current)
    const moves = solve(current)
    current = applyMoves(current, moves)
    if (!achieved(current)) throw new Error(`No se ha completado: ${label}`)
    phases.push({ id, label, pattern, moves })
  }
  return { phases, moves: phases.flatMap(phase => phase.moves) }
}
