import { solveWithMethod } from './method-registry.ts'
import type { CubeState } from './index.ts'

self.onmessage = (event: MessageEvent<{ cube: CubeState; methodId: string }>) => {
  try {
    self.postMessage({ solution: solveWithMethod(event.data.cube, event.data.methodId) })
  } catch (error) {
    self.postMessage({ error: error instanceof Error ? error.message : 'No se ha podido calcular la solución.' })
  }
}
