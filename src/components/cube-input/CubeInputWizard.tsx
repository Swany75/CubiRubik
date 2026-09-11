import { useRef, useState } from 'react'
import { FACE_COLORS } from '../../cube-engine'
import type { Color } from '../../cube-engine'
import { createCubeDraft, INPUT_ORDER, paintSticker, validateCubeInput } from '../../cube-engine/input'
import { COLORS, COLOR_NAMES, FACE_NAMES, TOP_CENTER } from '../cube/colors'
import { useCubeStore } from '../../stores/cube-store'

const buttonStyle = 'rounded-xl px-5 py-3 text-sm font-medium transition hover:bg-[#e2e6da] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2b5144] disabled:opacity-35'

export function CubeInputWizard({ onApplied }: { onApplied: () => void }) {
  const [draft, setDraft] = useState(createCubeDraft)
  const [step, setStep] = useState(0)
  const [selected, setSelected] = useState<Color>('white')
  const [attempted, setAttempted] = useState(false)
  const [complete, setComplete] = useState(false)
  const heading = useRef<HTMLHeadingElement>(null)
  const loadCube = useCubeStore(state => state.loadCube)
  const face = INPUT_ORDER[step]
  const result = validateCubeInput(draft)
  const issues = attempted && !result.valid ? result.issues : []
  const assigned = draft[face].filter(Boolean).length - 1
  const goTo = (next: number) => {
    setStep(next)
    heading.current?.focus()
  }
  const submit = () => {
    setAttempted(true)
    if (result.valid) {
      loadCube(result.cube)
      setComplete(true)
      onApplied()
    }
  }

  if (complete) return <section className="rounded-3xl border border-[#253c33]/10 bg-white/65 p-6 sm:p-8" aria-label="Introducción completada">
    <span className="mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-[#e2e9dd] text-2xl" aria-hidden="true">✓</span>
    <h2 className="font-serif text-3xl">Tu cubo, en pantalla.</h2>
    <p role="status" className="mt-4 text-sm leading-relaxed text-[#65746a]">Colores comprobados: 9 de cada color y 6 centros distintos. El visualizador muestra tu configuración.</p>
    <p className="mt-3 text-sm text-[#65746a]">Gíralo para compararlo con tu cubo físico. Puedes volver a cualquier cara y corregirla.</p>
    <button className={`${buttonStyle} mt-6 border border-[#253c33]/20`} onClick={() => setComplete(false)}>Editar colores</button>
  </section>

  return <section className="rounded-3xl border border-[#253c33]/10 bg-white/65 p-5 sm:p-7" aria-label="Asistente de colores">
    <div className="mb-6 flex gap-2" aria-label="Progreso de caras">
      {INPUT_ORDER.map((item, i) => <button key={item} onClick={() => goTo(i)} aria-label={`Ir a cara ${FACE_NAMES[item]}`} aria-current={i === step ? 'step' : undefined} className={`flex h-10 flex-1 items-center justify-center rounded-lg border ${i === step ? 'border-[#2b5144] bg-[#e2e9dd]' : 'border-[#253c33]/10'} focus-visible:outline-2`}>
        <span className="h-3 w-3 rounded-sm border border-black/15" style={{ backgroundColor: COLORS[FACE_COLORS[item]] }} />
        <span className="ml-1.5 text-xs">{i + 1}</span>
      </button>)}
    </div>
    <h2 ref={heading} tabIndex={-1} className="text-xl font-semibold outline-none" aria-live="polite">Paso {step + 1} de 6 · cara {FACE_NAMES[face]}</h2>
    <p className="mt-2 text-sm leading-relaxed text-[#65746a]">Mira de frente el centro <strong>{COLOR_NAMES[FACE_COLORS[face]]}</strong>, con el centro <strong>{COLOR_NAMES[TOP_CENTER[face]]}</strong> en la cara de arriba. Gira el cubo entero, sin mover sus capas.</p>

    <p className="mb-2 mt-5 text-center text-xs text-[#65746a]">↑ Arriba: centro {COLOR_NAMES[TOP_CENTER[face]]}</p>
    <div className="mx-auto grid w-full max-w-[240px] grid-cols-3 gap-2 rounded-2xl bg-[#25312d] p-2.5" aria-label={`Pegatinas de la cara ${FACE_NAMES[face]}`}>
      {draft[face].map((color, index) => {
        const flagged = issues.some(issue => (issue.kind !== 'count' || (issue.count ?? 0) > 9) && issue.stickers.some(sticker => sticker.face === face && sticker.index === index))
        const label = `Cara ${FACE_NAMES[face]}, fila ${Math.floor(index / 3) + 1}, columna ${index % 3 + 1}: ${color ? COLOR_NAMES[color] : 'sin asignar'}`
        return <button key={index} disabled={index === 4} aria-label={index === 4 ? `${label}, centro fijo` : label} data-sticker-index={index} data-color={color ?? 'empty'} onClick={() => setDraft(previous => paintSticker(previous, face, index, selected))} className={`relative aspect-square rounded-lg border-2 ${flagged ? 'border-rose-500' : 'border-transparent'} text-sm shadow-sm focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#7ebfee]`} style={{ backgroundColor: color ? COLORS[color] : '#d9ded8', color: color === 'blue' || color === 'red' || color === 'green' ? '#fff' : '#253c33' }}>
          {index === 4 ? <span className="text-[10px] font-semibold">CENTRO</span> : !color ? <span className="text-lg">+</span> : <span className="text-[10px] opacity-75">{index + 1}</span>}
        </button>
      })}
    </div>
    <p className="mt-2 text-center text-xs text-[#65746a]">{assigned} de 8 pegatinas · el centro es fijo</p>

    <fieldset className="mt-5">
      <legend className="mb-3 text-sm font-medium">Elige un color y pulsa las pegatinas</legend>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
        {INPUT_ORDER.map(item => FACE_COLORS[item]).map(color => <button type="button" key={color} aria-label={`Pintar ${COLOR_NAMES[color]}`} aria-pressed={selected === color} onClick={() => setSelected(color)} className={`flex min-h-16 flex-col items-center justify-center gap-1 rounded-xl border ${selected === color ? 'border-[#2b5144] bg-[#e2e9dd] ring-1 ring-[#2b5144]' : 'border-[#253c33]/10'} focus-visible:outline-2 focus-visible:outline-offset-2`}>
          <span className="h-5 w-5 rounded-md border border-black/15" style={{ backgroundColor: COLORS[color] }} /><span className="text-[10px]">{COLOR_NAMES[color]}</span>
        </button>)}
      </div>
    </fieldset>

    {issues.length > 0 && <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-950" role="alert">
      <p className="font-semibold">Revisa los colores antes de continuar</p>
      <p className="mt-1 text-xs">Tus datos se conservan. Pulsa una cara para corregirla.</p>
      {issues.map((issue, i) => <div key={i} className="mt-3 text-xs">
        <p>{issue.kind === 'missing' ? `Faltan ${issue.stickers.length} pegatinas por asignar.` : issue.kind === 'center' ? 'Hay centros repetidos o distintos de su cara.' : `${COLOR_NAMES[issue.color!]}: ${issue.count} de 9. ${issue.count! > 9 ? `Sobran ${issue.count! - 9}. Revisa las posiciones con este color:` : `Faltan ${9 - issue.count!}. Revisa las pegatinas sin asignar o los colores que sobran.`}`}</p>
        {(issue.kind !== 'count' || issue.count! > 9) && INPUT_ORDER.map(item => {
          const locations = issue.stickers.filter(sticker => sticker.face === item)
          return locations.length ? <button key={item} onClick={() => goTo(INPUT_ORDER.indexOf(item))} className="mt-1 block text-left underline underline-offset-2">Cara {FACE_NAMES[item]}: {locations.map(({ index }) => `f${Math.floor(index / 3) + 1} c${index % 3 + 1}`).join(', ')}</button> : null
        })}
      </div>)}
      <p className="mt-3 text-xs">f = fila, c = columna. Un exceso indica posiciones que revisar, no cuál se ha copiado mal.</p>
    </div>}

    <div className="mt-6 flex items-center justify-between gap-2 border-t border-[#253c33]/10 pt-5">
      <button className={buttonStyle} disabled={step === 0} onClick={() => goTo(step - 1)}>Atrás</button>
      {step < 5 ? <button className={`${buttonStyle} bg-[#2b5144] text-white hover:bg-[#3b6656]`} onClick={() => goTo(step + 1)}>Siguiente →</button> : <button className={`${buttonStyle} bg-[#2b5144] text-white hover:bg-[#3b6656]`} onClick={submit}>Validar y ver cubo</button>}
    </div>
    {attempted && result.valid && step < 5 && <button onClick={submit} className={`${buttonStyle} mt-3 w-full bg-[#2b5144] text-white hover:bg-[#3b6656]`}>Validar y ver cubo</button>}
  </section>
}
