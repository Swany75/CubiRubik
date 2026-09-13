import { useEffect, useState } from 'react'
import { CanvasTexture, SRGBColorSpace } from 'three'
import type { Color } from '../../cube-engine'
import { COLOR_SYMBOLS } from './colors'

/** Local canvas texture: no remote font or image is needed, including offline. */
export function StickerSymbol({ color }: { color: Color }) {
  const [texture] = useState(() => {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 128
    const ctx = canvas.getContext('2d')!
    ctx.fillStyle = '#fff'
    ctx.beginPath(); ctx.arc(64, 64, 58, 0, Math.PI * 2); ctx.fill()
    ctx.fillStyle = '#111'
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = 'bold 82px Arial'
    ctx.fillText(COLOR_SYMBOLS[color], 64, 66)
    const result = new CanvasTexture(canvas)
    result.colorSpace = SRGBColorSpace
    return result
  })
  useEffect(() => () => texture.dispose(), [texture])
  return <mesh position={[0, 0, 0.022]} name={'symbol-' + color}>
    <planeGeometry args={[0.36, 0.36]} />
    <meshBasicMaterial map={texture} transparent toneMapped={false} />
  </mesh>
}
