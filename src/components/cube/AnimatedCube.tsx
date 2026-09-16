import { useLayoutEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import type { Texture } from 'three'
import { Group } from 'three'
import { FACES, FACE_BASIS, parseMove, stickerPosition } from '../../cube-engine'
import type { Face, Vector } from '../../cube-engine'
import { CUBE_SKINS } from '../../appearance/cube-skins'
import { isBodySkinUnlocked } from '../../achievements/catalog'
import { displayStickerColor, normalizeAppearance } from '../../appearance/custom-colors'
import { useCubeStore } from '../../stores/cube-store'
import { StickerSymbol } from './StickerSymbol'
import { useSessionStore } from '../../stores/session-store'
import { useViewerStore } from '../../stores/viewer-store'
import { easeStandard, useReducedMotion } from '../../design-system/motion'

const ROTATIONS: Record<Face, Vector> = {
  U: [-Math.PI / 2, 0, 0], D: [Math.PI / 2, 0, 0],
  F: [0, 0, 0], B: [0, Math.PI, 0], L: [0, -Math.PI / 2, 0], R: [0, Math.PI / 2, 0],
}
const POSITIONS: Vector[] = [-1, 0, 1].flatMap((x) => [-1, 0, 1].flatMap((y) => [-1, 0, 1].map((z): Vector => [x, y, z])))
const STICKERS = FACES.flatMap((face) => Array.from({ length: 9 }, (_, index) => ({ face, index, position: stickerPosition(face, index) })))

export function AnimatedCube({ environmentMap }: { environmentMap: Texture | null }) {
  const { symbols, speed, skin: requestedSkin, palette, unlockedAchievements, appearanceMode, customColors } = useSessionStore()
  const appearance = normalizeAppearance(appearanceMode, customColors, unlockedAchievements)
  const skin = appearance.appearanceMode === 'custom' ? 'classic' : (isBodySkinUnlocked(requestedSkin, unlockedAchievements) ? requestedSkin : 'classic')
  const stickerColor = (color: keyof typeof customColors) => displayStickerColor(color, skin, palette, appearance.appearanceMode, appearance.customColors)
  const reducedMotion = useReducedMotion()
  const finish = CUBE_SKINS[skin]
  const whiteDown = useViewerStore(state => state.whiteDown)
  const cube = useCubeStore((state) => state.cube)
  const active = useCubeStore((state) => state.active)
  const finishMove = useCubeStore((state) => state.finishMove)
  const layer = useRef<Group>(null)
  const elapsed = useRef(0)
  const completed = useRef(false)
  const invalidate = useThree((state) => state.invalidate)
  const turn = active ? parseMove(active.move) : null

  useLayoutEffect(() => {
    elapsed.current = 0
    completed.current = false
    layer.current?.rotation.set(0, 0, 0)
    invalidate()
  }, [active, invalidate])

  useFrame((_, delta) => {
    if (!active || !turn || !layer.current || completed.current) return
    elapsed.current += Math.min(delta, 0.05) * speed
    const duration = Math.abs(turn.quarterTurns) === 2 ? 0.48 : 0.32
    const progress = reducedMotion ? 1 : Math.min(elapsed.current / duration, 1)
    const eased = reducedMotion ? 1 : easeStandard(progress)
    const angle = turn.quarterTurns * Math.PI / 2 * eased
    layer.current.rotation.set(turn.axis === 0 ? angle : 0, turn.axis === 1 ? angle : 0, turn.axis === 2 ? angle : 0)
    invalidate()
    if (progress === 1) {
      completed.current = true
      finishMove(active.id)
    }
  })

  const moving = (position: Vector) => !!turn && position[turn.axis] === turn.layer
  const pieces = (animated: boolean) => <>
    {POSITIONS.filter((position) => moving(position) === animated).map((position) => (
      <RoundedBox key={`piece-${position.join(',')}`} position={position} args={[0.97, 0.97, 0.97]} radius={0.065} smoothness={3}>
        <meshPhysicalMaterial key={skin} envMap={environmentMap} {...finish.body} />
      </RoundedBox>
    ))}
    {STICKERS.filter(({ position }) => moving(position) === animated).map(({ face, index, position }) => (
      <RoundedBox key={`${face}${index}`} position={position.map((value, axis) => value + FACE_BASIS[face].normal[axis] * 0.493) as Vector} rotation={ROTATIONS[face]} args={[skin === 'chrome' ? 0.78 : 0.85, skin === 'chrome' ? 0.78 : 0.85, 0.035]} radius={0.045} smoothness={3}>
        <meshPhysicalMaterial key={skin} envMap={environmentMap} {...finish.stickers} color={stickerColor(cube[face][index])} emissive={stickerColor(cube[face][index])} />
        {symbols && <StickerSymbol key={cube[face][index]} color={cube[face][index]} />}
      </RoundedBox>
    ))}
  </>

  return <group name="rubik-cube" rotation={[whiteDown ? Math.PI : 0, 0, 0]}><group name="stationary-pieces">{pieces(false)}</group><group name="turning-layer" ref={layer}>{pieces(true)}</group></group>
}
