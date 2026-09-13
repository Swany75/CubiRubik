import { create } from 'zustand'
import { applyMove, createSolvedCube, generateScramble, inverseMove, parseMove } from '../cube-engine/index.ts'
import type { ResolutionPlan } from '../cube-engine/methods.ts'
import type { CubeState, Move } from '../cube-engine/index.ts'
import { validateCubeInput } from '../cube-engine/input.ts'

type ActiveMove = { id: number; move: Move }
type CubeStore = {
  cube: CubeState
  active: ActiveMove | null
  queue: Move[]
  revision: number
  scrambleSequence: Move[]
  enqueue: (moves: readonly Move[]) => void
  finishMove: (id: number) => void
  scramble: () => void
  reset: () => void
  loadCube: (cube: CubeState) => void
  solution: ResolutionPlan | null
  cursor: number
  stepTarget: number | null
  installSolution: (solution: ResolutionPlan, revision: number) => boolean
  nextStep: () => void
  previousStep: () => void
}

export const useCubeStore = create<CubeStore>((set, get) => ({
  cube: createSolvedCube(), active: null, queue: [], revision: 0, scrambleSequence: [],
  solution: null, cursor: 0, stepTarget: null,
  installSolution: (solution, revision) => {
    if (get().revision !== revision || get().active) return false
    set({ solution: structuredClone(solution), cursor: 0, stepTarget: null })
    return true
  },
  nextStep: () => set(state => {
    if (!state.solution || state.active || state.cursor >= state.solution.moves.length) return state
    return { active: { id: state.revision + 1, move: state.solution.moves[state.cursor] }, revision: state.revision + 1, stepTarget: state.cursor + 1 }
  }),
  previousStep: () => set(state => {
    if (!state.solution || state.active || state.cursor === 0) return state
    return { active: { id: state.revision + 1, move: inverseMove(state.solution.moves[state.cursor - 1]) }, revision: state.revision + 1, stepTarget: state.cursor - 1 }
  }),
  loadCube: (cube) => {
    const result = validateCubeInput(cube)
    if (!result.valid) throw new Error('El cubo introducido no supera la validación de colores y centros')
    set((state) => ({ cube: result.cube, active: null, queue: [], scrambleSequence: [], revision: state.revision + 1, solution: null, cursor: 0, stepTarget: null }))
  },
  enqueue: (moves) => {
    moves.forEach(parseMove)
    set((state) => {
      const queue = [...state.queue, ...moves]
      if (state.active || queue.length === 0) return { queue }
      return { active: { id: state.revision + 1, move: queue[0] }, queue: queue.slice(1), revision: state.revision + 1, solution: null, cursor: 0, stepTarget: null }
    })
  },
  finishMove: (id) => set((state) => {
    // Reset invalidates callbacks from an interrupted animation.
    if (state.active?.id !== id) return state
    return {
      cube: applyMove(state.cube, state.active.move),
      cursor: state.stepTarget ?? state.cursor,
      stepTarget: null,
      active: state.queue.length ? { id: state.revision + 1, move: state.queue[0] } : null,
      queue: state.queue.slice(1), revision: state.revision + 1,
    }
  }),
  scramble: () => {
    if (get().active) return
    const sequence = generateScramble()
    set({ scrambleSequence: sequence })
    get().enqueue(sequence)
  },
  reset: () => set((state) => ({
    cube: createSolvedCube(), active: null, queue: [], scrambleSequence: [], revision: state.revision + 1, solution: null, cursor: 0, stepTarget: null,
  })),
}))
