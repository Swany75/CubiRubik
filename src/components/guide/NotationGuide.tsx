import { useState } from 'react'
import { Modal } from '../settings/Modal'
import { COLORS } from '../cube/colors'
import { ColorSwatch, ColorText } from '../cube/ColorSwatch'
import { FACE_COLORS, FACES } from '../../cube-engine'
import type { Face } from '../../cube-engine'

export function NotationGuide({ onClose }: { onClose: () => void }) {
  const [step, setStep] = useState(0)
  const [face, setFace] = useState<Face>('R')
  const [suffix, setSuffix] = useState('')
  const [demo, setDemo] = useState(0)
  const [answer, setAnswer] = useState('')
  const angle = suffix === "'" ? -90 : suffix === '2' ? 180 : 90
  const move = face + suffix
  return <Modal title="Aprende la notación" onClose={onClose}>
    <p className="mb-3 text-xs">Guía {step + 1} de 3 · Puedes volver a abrirla desde Opciones.</p>
    {step === 0 ? <>
      <h3 className="font-semibold">Una letra identifica una cara</h3>
      <p className="my-3 text-sm"><ColorText>R: derecha · L: izquierda · U: arriba · D: abajo · F: frente · B: detrás, con blanco arriba y verde delante.</ColorText></p>
      <p className="text-sm"><ColorText>En esta app las letras quedan ligadas a sus centros, incluso al girar la cámara o poner el blanco abajo para resolver. El centro amarillo siempre corresponde a D.</ColorText></p>
    </> : step === 1 ? <>
      <h3 className="font-semibold">La prima y el 2 cambian el giro</h3>
      <p className="my-3 text-sm">R gira 90° en sentido horario; R' gira 90° en sentido antihorario; R2 gira 180°. Mira siempre la cara que giras de frente.</p>
    </> : <>
      <h3 className="font-semibold">Comprueba lo aprendido</h3>
      <p className="my-3 text-sm">Mirando U de frente, ¿qué indica U'?</p>
      <div className="flex flex-wrap gap-2">{['90° horario', '90° antihorario', '180°'].map(value => <button key={value} onClick={() => setAnswer(value)} className="rounded-lg border px-3 py-2 text-sm">{value}</button>)}</div>
      <p role="status" className="mt-2 text-sm">{answer ? answer === '90° antihorario' ? '¡Correcto! La prima invierte el sentido.' : 'Prueba otra vez: la prima invierte un giro de 90°.' : 'Elige una respuesta.'}</p>
    </>}
    <div className="my-4 rounded-2xl border p-4">
      <div className="flex flex-wrap items-center justify-center gap-2">
        {FACES.map(value => <button key={value} aria-label={'Ejemplo cara ' + value} aria-pressed={face === value} onClick={() => { setFace(value); setDemo(0) }} className="rounded-lg border px-3 py-2 aria-pressed:bg-[var(--selected)]">{value}</button>)}
      </div>
      <div className="my-3 flex justify-center gap-2">{['', "'", '2'].map(value => <button key={value} aria-pressed={suffix === value} onClick={() => { setSuffix(value); setDemo(0) }} className="rounded-lg border px-3 py-2 aria-pressed:bg-[var(--selected)]">{face + value}</button>)}</div>
      <div className="mx-auto my-8 grid h-32 w-32 grid-cols-3 gap-1 transition-transform duration-700 motion-reduce:transition-none" style={{ transform: 'rotate(' + demo * angle + 'deg)' }} aria-label={'Demostración de ' + move}>
        {Array.from({ length: 9 }, (_, index) => <span key={index} className="flex items-center justify-center rounded-md border border-black/20 text-sm" style={{ color: ['R', 'F', 'B'].includes(face) ? '#fff' : '#111', background: COLORS[FACE_COLORS[face]] }}>{index + 1}</span>)}
      </div>
      <p className="mb-3 text-center text-sm">Cara {face} · centro <ColorSwatch color={FACE_COLORS[face]} /> · {Math.abs(angle)}° {angle < 0 ? 'antihorario' : 'horario'}</p>
      <button onClick={() => setDemo(value => value + 1)} className="mx-auto block rounded-xl bg-[var(--accent)] px-4 py-2 text-white">Probar {move}</button>
      <p className="mt-2 text-center text-xs">Ejemplo independiente: tu cubo se conserva.</p>
    </div>
    <div className="flex justify-between gap-3">
      <button disabled={step === 0} onClick={() => setStep(value => value - 1)} className="rounded-lg border px-3 py-2 disabled:opacity-35">Anterior</button>
      <button onClick={() => step === 2 ? onClose() : setStep(value => value + 1)} className="rounded-lg border px-3 py-2">{step === 2 ? 'Empezar con mi cubo' : 'Siguiente'}</button>
    </div>
  </Modal>
}
