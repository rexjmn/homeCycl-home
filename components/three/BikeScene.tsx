'use client'

import { Suspense, useState, useEffect, Component, type ReactNode, type ErrorInfo } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, Environment } from '@react-three/drei'
import { BikeModel } from './BikeModel'

class SceneErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null }
  static getDerivedStateFromError(e: Error) { return { error: e } }
  componentDidCatch(e: Error, info: ErrorInfo) { console.error('[BikeScene]', e.message, info) }
  render() {
    if (this.state.error) return (
      <div style={{ color: 'red', padding: 16, fontSize: 12 }}>
        3D Error: {(this.state.error as Error).message}
      </div>
    )
    return this.props.children
  }
}

function Loader() {
  return (
    <div style={{
      position: 'absolute', inset: 0, display: 'flex',
      alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 12,
    }}>
      <div style={{
        width: 40, height: 40, borderRadius: '50%',
        border: '2px solid rgba(34,197,94,0.2)',
        borderTop: '2px solid #22c55e',
        animation: 'spin 0.8s linear infinite',
      }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
      <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: 11 }}>Chargement du modèle…</span>
    </div>
  )
}

export default function BikeScene() {
  const [mounted, setMounted] = useState(false)
  useEffect(() => { setMounted(true) }, [])
  if (!mounted) return null

  return (
    <SceneErrorBoundary>
      <div style={{ width: '100%', height: '100%', position: 'relative' }}>
        <Loader />
        <Canvas
          camera={{ position: [2.5, 1.0, 3.5], fov: 42 }}
          style={{ background: 'transparent', position: 'relative', zIndex: 1 }}
          gl={{ alpha: true, antialias: true }}
        >
          {/* Rembrandt lighting */}
          <ambientLight intensity={0.3} />
          <directionalLight position={[-3, 4, 2]} intensity={2.5} color="#fff8e7" />
          <directionalLight position={[4, 1, -1]} intensity={0.7} color="#c8d8ff" />
          <directionalLight position={[0, -1, -4]} intensity={1.2} color="#22c55e" />

          <Environment preset="city" />

          <Suspense fallback={null}>
            <BikeModel autoRotate />
          </Suspense>

          <OrbitControls
            makeDefault
            enablePan={false}
            enableZoom={false}
            minPolarAngle={Math.PI / 4}
            maxPolarAngle={Math.PI / 1.8}
          />
        </Canvas>
      </div>
    </SceneErrorBoundary>
  )
}
