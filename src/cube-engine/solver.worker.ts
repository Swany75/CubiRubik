import { solveFirstTwoLayers } from './solver.ts'
import type { CubeState } from './index.ts'

self.onmessage = (event: MessageEvent<CubeState>) => {
  try {
    self.postMessage({ solution: solveFirstTwoLayers(event.data) })
  } catch (error) {
    self.postMessage({ error: error instanceof Error ? error.message : 'No se ha podido calcular la solución.' })
  }
}
