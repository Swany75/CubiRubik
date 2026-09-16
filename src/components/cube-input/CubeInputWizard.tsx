import { useRef } from 'react'
import { FACE_COLORS } from '../../cube-engine'
import type { Color } from '../../cube-engine'
import { inputOrientation, inputStickerIndex, inputDisplayIndex } from '../../cube-engine/input-orientation'
import type { CubeDraft } from '../../cube-engine/input'
import { countEditableColors, INPUT_ORDER, paintSticker, validateCubeInput } from '../../cube-engine/input'
import { COLOR_NAMES, FACE_NAMES, COLOR_SYMBOLS } from '../cube/colors'
import { ColorSwatch, ColorText } from '../cube/ColorSwatch'
import { displayStickerColor } from '../../appearance/custom-colors'
import { availableSkin } from '../../achievements/catalog'
import { useCubeStore } from '../../stores/cube-store'
import { useSessionStore } from '../../stores/session-store'

const buttonStyle = 'rounded-xl px-5 py-3 text-sm font-medium transition hover:bg-[var(--selected)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus)] disabled:opacity-35'

export function CubeInputWizard({ onApplied }: { onApplied: () => void }) {
  const { draft, step, selected, attempted, symbols, update, palette, appearanceMode, customColors, skin, unlockedAchievements } = useSessionStore()
  const stickerColor = (color: Color) => displayStickerColor(color, availableSkin(skin, unlockedAchievements), palette, appearanceMode, customColors)
  const setDraft = (change: (draft: CubeDraft) => CubeDraft) => update({ draft: change(useSessionStore.getState().draft) })
  const heading = useRef<HTMLHeadingElement>(null)
  const loadCube = useCubeStore(state => state.loadCube)
  const face = INPUT_ORDER[step]
  const guide = inputOrientation(face)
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
        <ColorSwatch color={FACE_COLORS[item]} />
        <span className="ml-1.5 text-xs">{i + 1}</span>
      </button>)}
    </div>
    <h2 ref={heading} tabIndex={-1} className="text-lg font-semibold outline-none" aria-live="polite">Paso {step + 1} de 6 · cara <ColorSwatch color={FACE_COLORS[face]} /></h2>
    <p className="mt-2 text-xs leading-relaxed text-[var(--muted)]">Mira de frente el centro <ColorSwatch color={FACE_COLORS[face]} />, con el centro <ColorSwatch color={guide.top} /> en la cara de arriba. Gira el cubo entero, sin mover sus capas.</p>
    {step > 0 && <p className="mt-1 text-xs leading-relaxed text-[var(--muted)]">Desde la cara anterior: <ColorText>{face === 'F' || face === 'D' ? 'inclina el cubo ¼ de vuelta para llevar el centro que mirabas arriba.' : 'mantén el blanco arriba y trae la cara de la derecha al frente con ¼ de vuelta.'}</ColorText></p>}

    <div className="orientation-guide" role="group" aria-label="Indicadores de orientación">
      {([['top', '↑', 'Arriba', guide.top], ['left', '←', 'Izquierda', guide.left], ['right', '→', 'Derecha', guide.right], ['bottom', '↓', 'Abajo', guide.bottom], ['back', '', 'Cara de atrás', guide.back]] as const).map(([position, arrow, label, color]) => <span key={position} className={'orientation-indicator orientation-' + position}>
        <span><span aria-hidden="true">{arrow}</span> {label}</span>
        <ColorSwatch color={color} />
      </span>)}
      <div className="orientation-face grid grid-cols-3 gap-1.5 rounded-2xl bg-[var(--cube-frame)] p-2" aria-label={`Pegatinas de la cara ${FACE_NAMES[face]}`}>
      {Array.from({ length: 9 }, (_, displayIndex) => {
        const index = inputStickerIndex(face, displayIndex)
        const color = draft[face][index]
        const flagged = issues.some(issue => (issue.kind !== 'count' || (issue.count ?? 0) > 9) && issue.stickers.some(sticker => sticker.face === face && sticker.index === index))
        const label = `Cara ${FACE_NAMES[face]}, fila ${Math.floor(displayIndex / 3) + 1}, columna ${displayIndex % 3 + 1}: ${color ? COLOR_NAMES[color] : 'sin asignar'}`
        return <button key={displayIndex} disabled={index === 4 || (exhausted && color !== selected)} aria-label={index === 4 ? `${label}, centro fijo` : label} data-sticker-index={displayIndex} data-color={color ?? 'empty'} onClick={() => setDraft(previous => paintSticker(previous, face, index, selected))} className={`relative aspect-square rounded-lg border-2 ${flagged ? 'border-[var(--error)]' : 'border-transparent'} text-sm shadow-sm disabled:cursor-not-allowed focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus)]`} style={{ backgroundColor: color ? stickerColor(color) : '#d9ded8', color: color === 'blue' || color === 'red' || color === 'green' ? '#fff' : 'var(--ink)' }}>
          {symbols && color ? <span className="text-xl font-bold">{COLOR_SYMBOLS[color]}</span> : index === 4 ? <span className="text-[10px] font-semibold">CENTRO</span> : !color ? <span className="text-lg">{symbols ? '?' : '+'}</span> : <span className="text-[10px] opacity-75">{displayIndex + 1}</span>}
        </button>
      })}
    </div>
    </div>
    <p className="mt-2 text-center text-xs text-[var(--muted)]">{assigned} de 8 pegatinas · el centro es fijo</p>

    <fieldset className="mt-3">
      <legend className="mb-2 text-xs font-medium">Elige un color y pulsa las pegatinas</legend>
      <div className="grid grid-cols-6 gap-1">
        {INPUT_ORDER.map(item => FACE_COLORS[item]).map(color => <button type="button" key={color} aria-label={`Pintar ${COLOR_NAMES[color]}`} disabled={counts[color] >= 8} aria-pressed={selected === color} onClick={() => update({ selected: color })} className={`flex min-h-16 disabled:opacity-45 disabled:cursor-not-allowed flex-col items-center justify-center gap-1 rounded-xl border ${selected === color ? 'border-[var(--accent)] bg-[var(--selected)] ring-1 ring-[var(--accent)]' : 'border-[var(--ink)]/10'} focus-visible:outline-2 focus-visible:outline-offset-2`}>
          <ColorSwatch color={color} /><span className="text-[10px] tabular-nums">{counts[color]}/8</span>
        </button>)}
      </div>
      <div className="mt-2 flex items-center gap-3">
        <button type="button" aria-pressed={selected === null} onClick={() => update({ selected: null })} className="shrink-0 rounded-lg border border-[var(--ink)]/20 px-3 py-2 text-xs aria-pressed:bg-[var(--selected)]">Borrar</button>
        <p role="status" className="text-[11px] text-[var(--muted)]"><ColorText>{exhausted ? COLOR_NAMES[selected!] + ' completo (8/8). Borra o cambia una pegatina para usarlo de nuevo.' : selected === null ? 'Pulsa una pegatina para quitar su color.' : 'Máximo 8 por color + su centro fijo.'}</ColorText></p>
      </div>
    </fieldset>

    {issues.length > 0 && <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-950" role="alert">
      <p className="font-semibold">Revisa los colores antes de continuar</p>
      <p className="mt-1 text-xs">Tus datos se conservan. Pulsa una cara para corregirla.</p>
      {issues.map((issue, i) => <div key={i} className="mt-3 text-xs">
        <p><ColorText>{issue.kind === 'missing' ? `Faltan ${issue.stickers.length} pegatinas por asignar.` : issue.kind === 'center' ? 'Hay centros repetidos o distintos de su cara.' : `${COLOR_NAMES[issue.color!]}: ${issue.count} de 9. ${issue.count! > 9 ? `Sobran ${issue.count! - 9}. Revisa las posiciones con este color:` : `Faltan ${9 - issue.count!}. Revisa las pegatinas sin asignar o los colores que sobran.`}`}</ColorText></p>
        {(issue.kind !== 'count' || issue.count! > 9) && INPUT_ORDER.map(item => {
          const locations = issue.stickers.filter(sticker => sticker.face === item)
          return locations.length ? <button key={item} onClick={() => goTo(INPUT_ORDER.indexOf(item))} className="mt-1 block text-left underline underline-offset-2">Cara <ColorSwatch color={FACE_COLORS[item]} />: {locations.map(({ index }) => { const visible = inputDisplayIndex(item, index); return `f${Math.floor(visible / 3) + 1} c${visible % 3 + 1}` }).join(', ')}</button> : null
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
