import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import { ColorText } from '../cube/ColorSwatch'

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const element = dialog.current!
    element.showModal()
    return () => element.close()
  }, [])
  return <dialog ref={dialog} onCancel={event => { event.preventDefault(); onClose() }} aria-label={title} className="app-modal m-auto max-h-[90dvh] w-[min(94vw,580px)] overflow-y-auto rounded-3xl border p-5 shadow-xl backdrop:bg-black/50">
    <div className="mb-4 flex items-center justify-between gap-3">
      <h2 className="font-serif text-2xl"><ColorText>{title}</ColorText></h2>
      <button onClick={onClose} aria-label="Cerrar" className="rounded-lg border px-3 py-2 text-sm">Cerrar</button>
    </div>
    {children}
  </dialog>
}
