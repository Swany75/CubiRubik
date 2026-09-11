import { useState } from 'react'
import { CubeViewer } from './components/cube/CubeViewer'
import { CubeInputWizard } from './components/cube-input/CubeInputWizard'
import { SolverControls } from './components/cube/SolverControls'
import { useViewerStore } from './stores/viewer-store'

export default function App() {
  const [applied, setApplied] = useState(false)
  const setWhiteDown = useViewerStore(state => state.setWhiteDown)
  return <div className="flex min-h-svh flex-col bg-[#f5f3ee] text-[#253c33]">
    <header className="flex items-center justify-between border-b border-[#253c33]/10 px-6 py-5 sm:px-12">
      <span className="flex items-center gap-3 text-xl font-semibold tracking-tight">
        <span className="grid h-9 w-9 grid-cols-2 gap-1 rounded-lg bg-[#2b5144] p-2" aria-hidden="true">{[0, 1, 2, 3].map(i => <span key={i} className="rounded-[1px] bg-[#f5f3ee]" />)}</span>
        CubiRubik.
      </span>
      <span className="text-[10px] tracking-[0.14em] text-[#738078]">TU CUBO, CARA A CARA</span>
    </header>
    <main className="mx-auto w-full max-w-7xl flex-1 px-5 py-8 sm:px-10">
      <div className="mb-8 text-center">
        <p className="mb-3 text-[10px] font-semibold tracking-[0.25em] text-[#7a857c]">OBSERVA · COPIA · COMPRUEBA</p>
        <h1 className="font-serif text-4xl tracking-tight sm:text-5xl">Cada cubo tiene su historia.</h1>
        <p className="mt-3 text-sm text-[#65746a]">Copia los colores del tuyo. Empezamos por el centro blanco.</p>
      </div>
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,480px)_minmax(0,1fr)]">
        <CubeInputWizard onApplied={() => { setApplied(true); setWhiteDown(false) }} />
        <section className="min-w-0 rounded-3xl border border-[#253c33]/10 lg:sticky lg:top-6" aria-label="Vista 3D del cubo">
          <div className="px-5 pt-5 text-center">
            <h2 className="text-sm font-semibold">{applied ? 'Tu cubo en 3D' : 'Tu referencia en 3D'}</h2>
            <p className="mt-2 text-xs text-[#65746a]">{applied ? 'Estado actual del cubo, con los movimientos aplicados.' : 'Valida tus colores o usa una mezcla de prueba.'}</p>
          </div>
          <div className="relative h-[360px] sm:h-[460px]">
            <div className="cube-glow pointer-events-none absolute inset-0" />
            <CubeViewer />
          </div>
          <p className="px-5 pb-5 text-center text-xs leading-relaxed text-[#65746a]">Arrastra para girar · Rueda para zoom · Botón derecho para desplazar<br /><span className="text-[10px]">En móvil: un dedo para girar; dos para acercar y desplazar.</span></p>
          <SolverControls onScramble={() => setApplied(true)} />
        </section>
      </div>
    </main>
    <footer className="border-t border-[#253c33]/10 px-6 py-4 text-center text-[10px] text-[#65746a]">Un giro de perspectiva.</footer>
  </div>
}
