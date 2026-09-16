import { solveCube } from './last-layer.ts'
import { DEFAULT_METHOD } from './methods.ts'
import type { SolverMethod } from './methods.ts'
import type { CubeState } from './index.ts'
import { guidedPlan } from './guided-plan.ts'

// Register future strategies here; renderer and navigation only consume the shared plan.
const methods: Record<string, SolverMethod> = {
  beginner: { id: DEFAULT_METHOD, label: 'Principiante', solve: solveCube },
}
export function solveWithMethod(cube: CubeState, methodId: string) {
  const method = Object.hasOwn(methods, methodId) ? methods[methodId] : undefined
  if (!method) throw new Error('Método de resolución no disponible.')
  return guidedPlan(method.solve(cube))
}
