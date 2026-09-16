import type { Move } from './index.ts'
import type { ResolutionPlan } from './methods.ts'

/** Guided steps are quarter turns; the engine still accepts all 18 moves. */
export function quarterTurns(moves: readonly Move[]): Move[] {
  return moves.flatMap(move => move.endsWith('2') ? [move[0] as Move, move[0] as Move] : [move])
}

export function guidedPlan(plan: ResolutionPlan): ResolutionPlan {
  const phases = plan.phases.map(phase => ({ ...phase, moves: quarterTurns(phase.moves) }))
  return { ...plan, phases, moves: phases.flatMap(phase => phase.moves) }
}
