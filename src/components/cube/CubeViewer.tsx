import { useEffect, useRef, useState } from 'react'
import type { ComponentRef } from 'react'
import type { Texture } from 'three'
import { PMREMGenerator } from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { Canvas, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { AnimatedCube } from './AnimatedCube'
import { useViewerStore } from '../../stores/viewer-store'
import { tokens } from '../../design-system/tokens'

function Scene() {
  const { gl, invalidate } = useThree()
  const [environmentMap, setEnvironmentMap] = useState<Texture | null>(null)
  const controls = useRef<ComponentRef<typeof OrbitControls>>(null)
  const cameraReset = useViewerStore(state => state.cameraReset)
  useEffect(() => {
    const orbit = controls.current
    if (!orbit) return
    // Clear remaining damping deltas before restoring position, zoom and pan.
    const damping = orbit.enableDamping
    orbit.enableDamping = false
    orbit.update()
    orbit.reset()
    orbit.enableDamping = damping
    invalidate()
  }, [cameraReset, invalidate])
  useEffect(() => {
    const generator = new PMREMGenerator(gl)
    const room = new RoomEnvironment()
    const environment = generator.fromScene(room, 0.04)
    setEnvironmentMap(environment.texture)
    room.dispose()
    generator.dispose()
    invalidate()
    return () => {
      environment.dispose()
    }
  }, [gl, invalidate])
  const setReady = useViewerStore((state) => state.setReady)
  useEffect(() => { setReady() }, [setReady])

  return <>
    <ambientLight color={tokens.cube.light} intensity={1.6} />
    <directionalLight color={tokens.cube.light} position={[5, 8, 6]} intensity={2.4} />
    <directionalLight color={tokens.cube.light} position={[-5, 2, -4]} intensity={1} />
    <AnimatedCube environmentMap={environmentMap} />
    <OrbitControls ref={controls} makeDefault enableDamping dampingFactor={0.08} minDistance={5} maxDistance={18} enablePan enableZoom />
  </>
}

export function CubeViewer() {
  return (
    <div className="absolute inset-0" role="img" aria-label="Cubo de Rubik 3 por 3 interactivo. Arrastra para girar, usa la rueda para acercar y el botón derecho para desplazar.">
      <Canvas camera={{ position: [6, 5, 7], fov: 36 }} dpr={[1, 2]} frameloop="demand" gl={{ antialias: true }} fallback={<p className="p-8 text-center">Tu navegador necesita WebGL para mostrar el cubo 3D.</p>}>
        <Scene />
      </Canvas>
    </div>
  )
}
