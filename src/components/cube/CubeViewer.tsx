import { useEffect } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { AnimatedCube } from './AnimatedCube'
import { useViewerStore } from '../../stores/viewer-store'

function Scene() {
  const setReady = useViewerStore((state) => state.setReady)
  useEffect(() => { setReady() }, [setReady])

  return <>
    <ambientLight intensity={1.6} />
    <directionalLight position={[5, 8, 6]} intensity={2.4} />
    <directionalLight position={[-5, 2, -4]} intensity={1} />
    <AnimatedCube />
    <OrbitControls makeDefault enableDamping dampingFactor={0.08} minDistance={5} maxDistance={18} enablePan enableZoom />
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
