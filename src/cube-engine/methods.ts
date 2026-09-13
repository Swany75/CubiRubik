import type { CubeState, Move } from './index.ts'

/** Shared contract: a future method may return any number of named phases. */
export type ResolutionPhase = { id: string; label: string; moves: Move[]; pattern?: string }
export type ResolutionPlan = { phases: ResolutionPhase[]; moves: Move[] }
export type SolverMethod = { id: string; label: string; solve: (cube: CubeState) => ResolutionPlan }
export const SOLVER_METHODS = [{ id: 'beginner', label: 'Principiante · capa por capa' }] as const
export const DEFAULT_METHOD = 'beginner'
