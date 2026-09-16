import { SkinPicker } from '../achievements/SkinPicker'
import { useSessionStore } from '../../stores/session-store'
import { SOLVER_METHODS } from '../../cube-engine/methods'
import { COLOR_SYMBOLS } from '../cube/colors'
import { ColorSwatch } from '../cube/ColorSwatch'
import { CustomColorReward } from './CustomColorEditor'
import type { Color } from '../../cube-engine'
import { installApp, usePwaStore } from '../../pwa'
import { Modal } from './Modal'

export function Settings({ onClose, onGuide, onScramble, onDesignSystem, onCustomize }: { onClose: () => void; onGuide: () => void; onScramble: () => void; onDesignSystem: () => void; onCustomize: () => void }) {
  const { theme, symbols, storageStatus, methodId, update, selectMethod } = useSessionStore()
  const { prompt, offlineReady, installed, error } = usePwaStore()
  return <Modal title="Opciones" onClose={onClose}>
    <div className="space-y-5 text-sm">
      <button onClick={onGuide} className="w-full rounded-xl border px-4 py-3 text-left">Guía interactiva de notación →</button>
      <button onClick={onDesignSystem} className="w-full rounded-xl border px-4 py-3 text-left">Ver sistema de diseño →</button>
      <div className="flex items-center justify-between gap-3">
        <span>Apariencia</span>
        <button onClick={() => update({ theme: theme === 'light' ? 'dark' : 'light' })} className="rounded-xl border px-4 py-2">{theme === 'light' ? 'Usar modo oscuro' : 'Usar modo claro'}</button>
      </div>
      <fieldset>
        <legend className="mb-3 font-medium">Personalización del cubo</legend>
        <SkinPicker />
        <div className="mt-3 flex items-center justify-between gap-3">
          <p className="text-xs text-[var(--muted)]">Conserva los colores y los símbolos de tu cubo.</p>
          <button onClick={onClose} className="shrink-0 rounded-lg border px-3 py-2 text-xs">Ver en mi cubo</button>
        </div>
      </fieldset>
      <CustomColorReward onOpen={onCustomize} />
      <label className="flex items-center justify-between gap-3"><span>Modo daltónico · símbolos en las pegatinas</span><input type="checkbox" checked={symbols} onChange={event => update({ symbols: event.target.checked })} className="h-5 w-5" /></label>
      {symbols && <p className="flex flex-wrap gap-3 text-xs">{(Object.keys(COLOR_SYMBOLS) as Color[]).map(color => <span key={color}>{COLOR_SYMBOLS[color]} <ColorSwatch color={color} /></span>)}</p>}
      <label className="flex items-center justify-between gap-3">Método de resolución
        <select value={methodId} onChange={event => selectMethod(event.target.value)} className="max-w-[65%] rounded-lg border p-2">{SOLVER_METHODS.map(method => <option key={method.id} value={method.id}>{method.label}</option>)}</select>
      </label>
      <div className="rounded-xl border p-3">
        <p>{storageStatus === 'unavailable' ? 'No se puede guardar en este navegador.' : storageStatus === 'recovered' ? 'No se pudo recuperar el guardado anterior. Empezamos una sesión nueva.' : 'Progreso guardado automáticamente en este dispositivo.'}</p>
        <p className="mt-1 text-xs">Puedes cerrar la pestaña y volver en pausa al último giro completado. También se guardan los colores pendientes y tus preferencias.</p>
      </div>
      <div className="rounded-xl border p-3">
        <p className="font-medium">CubiRubik como aplicación</p>
        {prompt ? <button onClick={() => { void installApp() }} className="mt-2 rounded-lg border px-3 py-2">Instalar aplicación</button> : <p className="mt-2 text-xs">{installed ? 'Aplicación instalada.' : 'Para instalarla, abre el menú del navegador y busca «Instalar aplicación» o «Añadir a pantalla de inicio». En Safari de iPhone: Compartir → Añadir a pantalla de inicio.'}</p>}
        <p role="status" className="mt-2 text-xs">{offlineReady ? 'Lista para usar sin conexión.' : error ? 'No se pudo preparar el uso sin conexión. Prueba a recargar con conexión.' : 'El uso sin conexión se prepara al abrir la versión publicada con conexión.'}</p>
      </div>
      <button onClick={onScramble} className="w-full rounded-xl bg-[var(--accent)] px-4 py-3 text-white">Nuevo cubo aleatorio</button>
      <p className="text-xs">Un cubo aleatorio inicia una resolución nueva y sustituye la actual.</p>
    </div>
  </Modal>
}
