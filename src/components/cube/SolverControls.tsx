import { useEffect, useRef, useState } from 'react'
import { isFirstTwoLayersSolved } from '../../cube-engine/solver'
import type { FirstTwoLayersSolution } from '../../cube-engine/solver'
import { useCubeStore } from '../../stores/cube-store'
import { useViewerStore } from '../../stores/viewer-store'
import { createSolvedCube } from '../../cube-engine'

export function SolverControls({ onScramble }: { onScramble: () => void }) {
  const { cube, active, queue, revision, enqueue, scramble, loadCube } = useCubeStore()
  const setWhiteDown = useViewerStore(state => state.setWhiteDown)
  const whiteDown = useViewerStore(state => state.whiteDown)
  const pending = useRef<{ worker: Worker; revision: number } | null>(null)
  const [computing, setComputing] = useState(false)
  const [error, setError] = useState('')
  const [plan, setPlan] = useState<FirstTwoLayersSolution | null>(null)

  useEffect(() => () => { pending.current?.worker.terminate() }, [])
  useEffect(() => {
    // Applying a new manual entry invalidates a calculation based on the old cube.
    if (pending.current && pending.current.revision !== revision) {
      pending.current.worker.terminate()
      pending.current = null
      setComputing(false)
    }
  }, [revision])

  const solve = () => {
    if (active || computing) return
    setError(''); setPlan(null); setComputing(true)
    try {
      const worker = new Worker(new URL('../../cube-engine/solver.worker.ts', import.meta.url), { type: 'module' })
      pending.current = { worker, revision }
      const finish = () => { worker.terminate(); pending.current = null; setComputing(false) }
      worker.onerror = () => { finish(); setError('No se ha podido iniciar el cálculo. Vuelve a intentarlo.') }
      worker.onmessage = (event: MessageEvent<{ solution?: FirstTwoLayersSolution; error?: string }>) => {
        const fresh = useCubeStore.getState().revision === revision
        finish()
        if (!fresh) return
        if (event.data.error) { setError(event.data.error); return }
        const solution = event.data.solution
        if (!solution) { setError('El cálculo no ha devuelto una solución.'); return }
        setPlan(solution)
        setWhiteDown(true)
        enqueue(solution.moves)
      }
      worker.postMessage(cube)
    } catch {
      pending.current?.worker.terminate()
      pending.current = null
      setComputing(false)
      setError('No se ha podido iniciar el cálculo. Vuelve a intentarlo.')
    }
  }

  const stop = () => {
    pending.current?.worker.terminate()
    pending.current = null
    setComputing(false); setPlan(null)
    // Return an unfinished quarter turn to its last committed, valid state.
    loadCube(cube)
  }
  const completed = plan ? plan.moves.length - queue.length - (active ? 1 : 0) : 0
  let boundary = 0
  const phase = plan?.phases.find(item => { boundary += item.moves.length; return completed < boundary })
  const busy = computing || !!active

  return <div className="mx-5 mb-5 rounded-2xl border border-[#253c33]/15 bg-white/60 p-4" aria-label="Prueba de resolución">
    <p className="mb-3 text-xs font-semibold text-[#65746a]">PRUEBA · PRIMERAS DOS CAPAS</p>
    <div className="flex flex-wrap gap-2">
      <button onClick={solve} disabled={busy} className="rounded-xl bg-[#2b5144] px-4 py-3 text-sm text-white hover:bg-[#3b6656] disabled:opacity-40">Resolver primeras 2 capas</button>
      <button onClick={() => { setError(''); setPlan(null); setWhiteDown(false); onScramble(); loadCube(createSolvedCube()); scramble() }} disabled={busy} className="rounded-xl border border-[#253c33]/20 px-4 py-3 text-sm disabled:opacity-40">Mezclar para probar</button>
      {busy && <button onClick={stop} className="rounded-xl border border-[#253c33]/20 px-4 py-3 text-sm">Detener</button>}
    </div>
    <p role="status" className="mt-3 text-xs leading-relaxed text-[#65746a]">
      {computing ? 'Calculando los movimientos…' : active ? plan ? `${phase?.label ?? 'Resolviendo'} · ${completed} de ${plan.moves.length} movimientos` : `Mezclando · ${queue.length + 1} movimientos pendientes` : plan && isFirstTwoLayersSolved(cube) ? 'Primeras dos capas resueltas.' : 'Cruz blanca → esquinas blancas → segunda capa.'}
    </p>
    {whiteDown && <p className="mt-2 text-xs text-[#65746a]">Vista con blanco abajo: las dos filas inferiores de los laterales forman las capas resueltas. Puedes girar la cámara.</p>}
    {error && <p role="alert" className="mt-3 rounded-lg bg-rose-50 p-3 text-sm text-rose-900">{error} Usa «Editar colores» para corregir la entrada.</p>}
  </div>
}
