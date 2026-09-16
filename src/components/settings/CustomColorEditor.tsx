import { useId, useState } from 'react'
import { FACES, FACE_COLORS } from '../../cube-engine'
import type { Color } from '../../cube-engine'
import { canCustomize, parseCustomColor } from '../../appearance/custom-colors'
import { useSessionStore } from '../../stores/session-store'
import { ColorSwatch } from '../cube/ColorSwatch'
import { COLOR_NAMES } from '../cube/colors'

export function CustomColorReward({ onOpen }: { onOpen: () => void }) {
  const unlocked = useSessionStore(state => canCustomize(state.unlockedAchievements))
  if (!unlocked) return null
  return <section className="mt-4 rounded-2xl border border-[var(--accent)] bg-[var(--selected)] p-4" aria-label="Recompensa por completar todo">
    <h3 className="text-sm font-semibold">✦ Tu paleta, sin límites</h3>
    <p className="mt-2 text-xs text-[var(--muted)]">100% de logros y skins. Has ganado la personalización HEX/RGB, una recompensa especial independiente de los acabados.</p>
    <button onClick={onOpen} className="mt-3 rounded-xl bg-[var(--accent)] px-4 py-3 text-sm text-[var(--on-accent)]">Personalizar colores</button>
  </section>
}

function ColorField({ color, face }: { color: Color; face: string }) {
  const value = useSessionStore(state => state.customColors[color])
  const [text, setText] = useState(value)
  const id = useId()
  const parsed = parseCustomColor(text)
  const change = (text: string) => {
    setText(text)
    const next = parseCustomColor(text)
    if (next) {
      const state = useSessionStore.getState()
      state.update({ customColors: { ...state.customColors, [color]: next } })
    }
  }
  return <div className="rounded-xl border border-[var(--border)] p-3">
    <label htmlFor={id} className="mb-2 flex items-center gap-2 text-xs font-medium">Cara {face} <ColorSwatch color={color} /><span className="ml-auto">Vista previa <ColorSwatch color={color} value={value} label={'Color personalizado: ' + value} /></span></label>
    <input id={id} aria-label={'Color personalizado de cara ' + face + ', centro ' + COLOR_NAMES[color]} aria-invalid={!parsed} aria-describedby={!parsed ? id + '-error' : undefined}
      value={text} onChange={event => change(event.target.value)} spellCheck={false} autoComplete="off" maxLength={40}
      className="min-h-11 w-full rounded-lg border border-[var(--control-border)] bg-[var(--surface)] px-3 py-2 font-mono text-sm" />
    {!parsed && <p id={id + '-error'} className="mt-2 text-xs text-[var(--error)]">Usa #RGB, #RRGGBB o rgb(0, 128, 255), con canales de 0 a 255.</p>}
  </div>
}

export function CustomColorEditor({ onClose }: { onClose: () => void }) {
  const { unlockedAchievements, appearanceMode, skin, update } = useSessionStore()
  if (!canCustomize(unlockedAchievements)) return null
  return <aside aria-label="Personalización avanzada" className="min-h-0 overflow-y-auto overscroll-contain rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4">
    <div className="flex items-start justify-between gap-3"><div><p className="text-xs text-[var(--muted)]">Recompensa especial · 100%</p><h2 className="mt-1 text-lg font-semibold">Tu paleta personal</h2></div><button onClick={onClose} className="rounded-lg border px-3 py-2 text-sm">Listo</button></div>
    <p className="my-3 text-xs text-[var(--muted)]">Introduce HEX o RGB. Cada valor válido se guarda y se refleja al instante en el cubo. Las muestras junto a U, D, F, B, L y R identifican los centros originales.</p>
    <label className="mb-3 flex items-center gap-2 text-sm"><input type="checkbox" checked={appearanceMode === 'custom'} onChange={event => update({ appearanceMode: event.target.checked ? 'custom' : 'skin', skin })} />Usar mi paleta en el cubo</label>
    {appearanceMode !== 'custom' && <p className="mb-3 text-xs text-[var(--muted)]">Estás viendo tu skin. Activa la paleta para ver tus cambios en el cubo.</p>}
    <div className="grid gap-2">{FACES.map(face => <ColorField key={face} face={face} color={FACE_COLORS[face]} />)}</div>
    <p className="mt-3 text-xs text-[var(--muted)]">Las pegatinas conservan su identidad y sus símbolos al girar. Puedes volver a una skin en cualquier momento sin perder esta paleta.</p>
  </aside>
}
