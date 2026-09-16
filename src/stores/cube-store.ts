import { create } from 'zustand'
import { applyMove, createSolvedCube, generateScramble, inverseMove, parseMove, isSolved } from '../cube-engine/index.ts'
import { isWhiteCrossSolved, isFirstLayerSolved, isFirstTwoLayersSolved } from '../cube-engine/solver.ts'
import { isYellowCrossSolved, areYellowCornersPlaced } from '../cube-engine/last-layer.ts'
import type { ResolutionPlan } from '../cube-engine/methods.ts'
import type { CubeState, Move } from '../cube-engine/index.ts'
import { validateCubeInput } from '../cube-engine/input.ts'
import { guidedPlan } from '../cube-engine/guided-plan.ts'
import { createPracticeStats, createPracticeRun, settlePractice, completePractice } from '../achievements/practice.ts'
import type { PracticeStats } from '../achievements/practice.ts'
import { useSessionStore } from './session-store.ts'

type ActiveMove = { id: number; move: Move }
type CubeStore = {
  practice: PracticeStats
  practiceActive: boolean
  practiceTick: number | null
  setPracticeActive: (active: boolean) => void
  tickPractice: () => void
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
  practice: createPracticeStats(), practiceActive: false, practiceTick: null,
  setPracticeActive: practiceActive => set(state => {
    if (state.practiceActive === practiceActive) return state
    const now = performance.now()
    const practice = settlePractice(state.practice, state.practiceTick, now)
    return { practice, practiceActive, practiceTick: practiceActive && practice.run?.started && !practice.run.completed ? now : null }
  }),
  tickPractice: () => set(state => {
    if (state.practiceTick === null) return state
    const now = performance.now()
    return { practice: settlePractice(state.practice, state.practiceTick, now), practiceTick: now }
  }),
  cube: createSolvedCube(), active: null, queue: [], revision: 0, scrambleSequence: [],
  solution: null, cursor: 0, stepTarget: null,
  installSolution: (solution, revision) => {
    if (get().revision !== revision || get().active) return false
    set(state => ({ solution: guidedPlan(solution), cursor: 0, stepTarget: null, practice: { ...state.practice, run: createPracticeRun() }, practiceTick: null }))
    return true
  },
  nextStep: () => set(state => {
    if (!state.solution || state.active || state.cursor >= state.solution.moves.length) return state
    const run = state.practice.run ?? createPracticeRun()
    return { active: { id: state.revision + 1, move: state.solution.moves[state.cursor] }, revision: state.revision + 1, stepTarget: state.cursor + 1,
      practice: { ...state.practice, run: { ...run, started: true } },
      practiceTick: state.practiceActive && !run.completed ? state.practiceTick ?? performance.now() : null }
  }),
  previousStep: () => set(state => {
    if (!state.solution || state.active || state.cursor === 0) return state
    return { active: { id: state.revision + 1, move: inverseMove(state.solution.moves[state.cursor - 1]) }, revision: state.revision + 1, stepTarget: state.cursor - 1 }
  }),
  loadCube: (cube) => {
    const result = validateCubeInput(cube)
    if (!result.valid) throw new Error('El cubo introducido no supera la validación de colores y centros')
    set((state) => ({ cube: result.cube, active: null, queue: [], scrambleSequence: [], revision: state.revision + 1, solution: null, cursor: 0, stepTarget: null, practice: { ...state.practice, run: null }, practiceTick: null }))
  },
  enqueue: (moves) => {
    moves.forEach(parseMove)
    if (moves.length === 0) return
    set((state) => {
      const queue = [...state.queue, ...moves]
      const current = useSessionStore.getState()
      const manualInvalidatesGuide = !!state.solution
      const practice = manualInvalidatesGuide || !current.achievementEligible ? { ...state.practice, run: null } : { ...state.practice, run: state.practice.run ?? createPracticeRun() }
      // Finish the active turn physically; manual input invalidates its guide.
      if (state.active) return { queue, solution: null, cursor: 0, stepTarget: null, revision: state.revision + 1, practice, practiceTick: null }
      return { active: { id: state.revision + 1, move: queue[0] }, queue: queue.slice(1), revision: state.revision + 1, solution: null, cursor: 0, stepTarget: null, practice, practiceTick: null }
    })
  },
  finishMove: (id) => set((state) => {
    // Reset invalidates callbacks from an interrupted animation.
    if (state.active?.id !== id) return state
    const previousCube = state.cube
    const cube = applyMove(previousCube, state.active.move)
    const now = performance.now()
    let practice = settlePractice(state.practice, state.practiceTick, now)
    const ui = useSessionStore.getState()
    if (ui.achievementEligible && !state.solution) {
      const reached = [
        [isWhiteCrossSolved, 'cross-white'], [isFirstLayerSolved, 'white-corners'], [isFirstTwoLayersSolved, 'second-layer'],
        [isYellowCrossSolved, 'yellow-cross'], [areYellowCornersPlaced, 'yellow-corners'], [isSolved, 'solved'],
      ] as const
      const earned = reached.filter(([check]) => check(previousCube) === false && check(cube)).map(([, id]) => id)
      if (earned.length) ui.update({ unlockedAchievements: [...ui.unlockedAchievements, ...earned] })
      if (isSolved(cube) && practice.run?.started && !practice.run.completed) practice = completePractice(practice)
    }
    if (state.solution && state.stepTarget === state.solution.moves.length && state.stepTarget > state.cursor && isSolved(cube) && ui.achievementEligible) practice = completePractice(practice)
    return {
      cube, practice, practiceTick: practice.run?.completed || state.practiceTick === null ? null : now,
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
    practice: { ...state.practice, run: null }, practiceTick: null,
    cube: createSolvedCube(), active: null, queue: [], scrambleSequence: [], revision: state.revision + 1, solution: null, cursor: 0, stepTarget: null,
  })),
}))
