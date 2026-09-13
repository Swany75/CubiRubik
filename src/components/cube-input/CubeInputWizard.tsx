import { useRef } from 'react'
import { FACE_COLORS, FACE_BASIS, FACES } from '../../cube-engine'
import type { Color, Face, Vector } from '../../cube-engine'
import type { CubeDraft } from '../../cube-engine/input'
import { countEditableColors, INPUT_ORDER, paintSticker, validateCubeInput } from '../../cube-engine/input'
import { COLORS, COLOR_NAMES, FACE_NAMES, COLOR_SYMBOLS } from '../cube/colors'
import { useCubeStore } from '../../stores/cube-store'
import { useSessionStore } from '../../stores/session-store'

const buttonStyle = 'rounded-xl px-5 py-3 text-sm font-medium transition hover:bg-[var(--selected)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus)] disabled:opacity-35'

const opposite: Record<Face, Face> = { U: 'D', D: 'U', F: 'B', B: 'F', L: 'R', R: 'L' }
function orientation(face: Face) {
  const basis = FACE_BASIS[face]
  const find = (vector: Vector): Color => {
    const adjacent = FACES.find(candidate => FACE_BASIS[candidate].normal.every((value, axis) => value === vector[axis]))
    return FACE_COLORS[adjacent ?? opposite[face]]
  }
  return { top: find(basis.up), left: find(basis.right.map(value => -value) as Vector), right: find(basis.right), bottom: find(basis.up.map(value => -value) as Vector), back: FACE_COLORS[opposite[face]] }
}

export function CubeInputWizard({ onApplied }: { onApplied: () => void }) {
  const { draft, step, selected, attempted, symbols, update } = useSessionStore()
  const setDraft = (change: (draft: CubeDraft) => CubeDraft) => update({ draft: change(useSessionStore.getState().draft) })
  const heading = useRef<HTMLHeadingElement>(null)
  const loadCube = useCubeStore(state => state.loadCube)
  const face = INPUT_ORDER[step]
  const guide = orientation(face)
  const result = validateCubeInput(draft)
  const issues = attempted && !result.valid ? result.issues : []
  const counts = countEditableColors(draft)
  const exhausted = selected !== null && counts[selected] >= 8
  const assigned = draft[face].filter(Boolean).length - 1
  const goTo = (next: number) => {
    update({ step: next })
    heading.current?.focus()
  }
  const submit = () => {
    update({ attempted: true })
    if (result.valid) {
      loadCube(result.cube)
      onApplied()
    }
  }

  return <section className="rounded-3xl border border-[var(--ink)]/10 bg-[var(--surface)] p-4" aria-label="Asistente de colores">
    <div className="mb-3 flex gap-2" aria-label="Progreso de caras">
      {INPUT_ORDER.map((item, i) => <button key={item} onClick={() => goTo(i)} aria-label={`Ir a cara ${FACE_NAMES[item]}`} aria-current={i === step ? 'step' : undefined} className={`flex h-10 flex-1 items-center justify-center rounded-lg border ${i === step ? 'border-[var(--accent)] bg-[var(--selected)]' : 'border-[var(--ink)]/10'} focus-visible:outline-2`}>
        <span className="h-3 w-3 rounded-sm border border-black/15" style={{ backgroundColor: COLORS[FACE_COLORS[item]] }} />
        <span className="ml-1.5 text-xs">{i + 1}</span>
      </button>)}
    </div>
    <h2 ref={heading} tabIndex={-1} className="text-lg font-semibold outline-none" aria-live="polite">Paso {step + 1} de 6 · cara {FACE_NAMES[face]}</h2>
    <p className="mt-2 text-xs leading-relaxed text-[var(--muted)]">Mira de frente el centro <strong>{COLOR_NAMES[FACE_COLORS[face]]}</strong>, con el centro <strong>{COLOR_NAMES[guide.top]}</strong> en la cara de arriba. Gira el cubo entero, sin mover sus capas.</p>

    <div className="orientation-guide" role="group" aria-label="Indicadores de orientación">
      {([['top', '↑', 'Arriba', guide.top], ['left', '←', 'Izquierda', guide.left], ['right', '→', 'Derecha', guide.right], ['bottom', '↓', 'Abajo', guide.bottom], ['back', '', 'Cara de atrás', guide.back]] as const).map(([position, arrow, label, color]) => <span key={position} className={'orientation-indicator orientation-' + position}>
        <span><span aria-hidden="true">{arrow}</span> {label}</span>
        <span className="orientation-color"><i className="orientation-swatch" style={{ backgroundColor: COLORS[color] }} aria-hidden="true" /><span>{COLOR_NAMES[color]}</span></span>
      </span>)}
      <div className="orientation-face grid grid-cols-3 gap-1.5 rounded-2xl bg-[var(--cube-frame)] p-2" aria-label={`Pegatinas de la cara ${FACE_NAMES[face]}`}>
      {draft[face].map((color, index) => {
        const flagged = issues.some(issue => (issue.kind !== 'count' || (issue.count ?? 0) > 9) && issue.stickers.some(sticker => sticker.face === face && sticker.index === index))
        const label = `Cara ${FACE_NAMES[face]}, fila ${Math.floor(index / 3) + 1}, columna ${index % 3 + 1}: ${color ? COLOR_NAMES[color] : 'sin asignar'}`
        return <button key={index} disabled={index === 4 || (exhausted && color !== selected)} aria-label={index === 4 ? `${label}, centro fijo` : label} data-sticker-index={index} data-color={color ?? 'empty'} onClick={() => setDraft(previous => paintSticker(previous, face, index, selected))} className={`relative aspect-square rounded-lg border-2 ${flagged ? 'border-[var(--error)]' : 'border-transparent'} text-sm shadow-sm disabled:cursor-not-allowed focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus)]`} style={{ backgroundColor: color ? COLORS[color] : '#d9ded8', color: color === 'blue' || color === 'red' || color === 'green' ? '#fff' : 'var(--ink)' }}>
          {symbols && color ? <span className="text-xl font-bold">{COLOR_SYMBOLS[color]}</span> : index === 4 ? <span className="text-[10px] font-semibold">CENTRO</span> : !color ? <span className="text-lg">{symbols ? '?' : '+'}</span> : <span className="text-[10px] opacity-75">{index + 1}</span>}
        </button>
      })}
    </div>
    </div>
    <p className="mt-2 text-center text-xs text-[var(--muted)]">{assigned} de 8 pegatinas · el centro es fijo</p>

    <fieldset className="mt-3">
      <legend className="mb-2 text-xs font-medium">Elige un color y pulsa las pegatinas</legend>
      <div className="grid grid-cols-6 gap-1">
        {INPUT_ORDER.map(item => FACE_COLORS[item]).map(color => <button type="button" key={color} aria-label={`Pintar ${COLOR_NAMES[color]}`} disabled={counts[color] >= 8} aria-pressed={selected === color} onClick={() => update({ selected: color })} className={`flex min-h-16 disabled:opacity-45 disabled:cursor-not-allowed flex-col items-center justify-center gap-1 rounded-xl border ${selected === color ? 'border-[var(--accent)] bg-[var(--selected)] ring-1 ring-[var(--accent)]' : 'border-[var(--ink)]/10'} focus-visible:outline-2 focus-visible:outline-offset-2`}>
          <span className="h-5 w-5 rounded-md border border-black/15" style={{ backgroundColor: COLORS[color], color: color === 'white' || color === 'yellow' || color === 'orange' ? '#111' : '#fff' }}>{symbols ? COLOR_SYMBOLS[color] : null}</span><span className="text-[10px]">{COLOR_NAMES[color]}</span><span className="text-[10px] tabular-nums">{counts[color]}/8</span>
        </button>)}
      </div>
      <div className="mt-2 flex items-center gap-3">
        <button type="button" aria-pressed={selected === null} onClick={() => update({ selected: null })} className="shrink-0 rounded-lg border border-[var(--ink)]/20 px-3 py-2 text-xs aria-pressed:bg-[var(--selected)]">Borrar</button>
        <p role="status" className="text-[11px] text-[var(--muted)]">{exhausted ? COLOR_NAMES[selected!] + ' completo (8/8). Borra o cambia una pegatina para usarlo de nuevo.' : selected === null ? 'Pulsa una pegatina para quitar su color.' : 'Máximo 8 por color + su centro fijo.'}</p>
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

    <div className="mt-3 flex items-center justify-between gap-2 border-t border-[var(--ink)]/10 pt-3">
      <button className={buttonStyle} disabled={step === 0} onClick={() => goTo(step - 1)}>Atrás</button>
      {step < 5 ? <button className={`${buttonStyle} bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)]`} onClick={() => goTo(step + 1)}>Siguiente →</button> : <button className={`${buttonStyle} bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)]`} onClick={submit}>Validar y ver cubo</button>}
    </div>
    {attempted && result.valid && step < 5 && <button onClick={submit} className={`${buttonStyle} mt-3 w-full bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)]`}>Validar y ver cubo</button>}
  </section>
}
