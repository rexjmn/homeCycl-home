'use client'

import { useRef, useState, useMemo, useEffect } from 'react'
import { useGLTF, Html } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import type { ThreeEvent } from '@react-three/fiber'
import * as THREE from 'three'
import type { HotspotInfo } from '@/lib/types'
import { BIKE_HOTSPOTS } from '@/lib/constants/hotspots'
import { findHotspotMesh, type FocusPoints, type BikeFocusData } from '@/lib/three/bikeFocus'

interface BikeModelProps {
  autoRotate?: boolean
  showHotspots?: boolean
  /**
   * Reçoit les points d'enfoque de chaque pièce en coordonnées MONDE, dans le
   * même repère que celui réellement rendu (modèle centré + mis à l'échelle).
   * C'est la source unique pour piloter la caméra : impossible que la caméra
   * vise ailleurs que là où la bici est dessinée.
   */
  onFocusPoints?: (data: BikeFocusData) => void
}

export function BikeModel({ autoRotate = true, showHotspots = true, onFocusPoints }: BikeModelProps) {
  const groupRef = useRef<THREE.Group>(null)
  const [activeHotspot, setActiveHotspot] = useState<HotspotInfo | null>(null)
  const [hovered, setHovered] = useState(false)

  const { scene: rawScene } = useGLTF('/models/sports_bike.glb')

  // Clone + center + scale synchronously so first render is already correct.
  // On calcule aussi, pour chaque hotspot : sa position locale (pour la pastille)
  // et son point d'enfoque en coordonnées monde (pour la caméra).
  const { scene, scale, hotspots, markerSize, focusPoints, modelRadius, meshNames } = useMemo(() => {
    const cloned = rawScene.clone(true)
    const box = new THREE.Box3().setFromObject(cloned)
    const size = new THREE.Vector3()
    box.getSize(size)
    const center = new THREE.Vector3()
    box.getCenter(center)
    cloned.position.sub(center)
    const maxDim = Math.max(size.x, size.y, size.z)
    const s = maxDim > 0 ? 2 / maxDim : 1
    // rayon englobant du modèle entier en coordonnées monde (après échelle)
    const modelRadius = 0.5 * size.length() * s

    cloned.updateMatrixWorld(true)

    const meshes: THREE.Mesh[] = []
    cloned.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) meshes.push(o as THREE.Mesh)
    })
    const meshNames = meshes.map((m) => m.name)

    const tmpBox = new THREE.Box3()
    const tmpVec = new THREE.Vector3()
    const tmpSphere = new THREE.Sphere()
    const fp: FocusPoints = {}

    const resolved = BIKE_HOTSPOTS.map((h) => {
      const mesh = findHotspotMesh(cloned, meshes, h.id, h.meshName)
      if (!mesh) {
        console.warn('[BikeModel] pièce introuvable pour le hotspot:', h.id, h.meshName)
        return { ...h, position: h.position ?? ([0, 0, 0] as [number, number, number]) }
      }
      tmpBox.setFromObject(mesh)
      tmpBox.getCenter(tmpVec)
      tmpBox.getBoundingSphere(tmpSphere)
      // position locale (dans le groupe) — la pastille en hérite de l'échelle.
      const local: [number, number, number] = [tmpVec.x, tmpVec.y, tmpVec.z]
      // point monde = position locale * échelle du groupe (rotation/position nulles ici).
      fp[h.id] = {
        center: [tmpVec.x * s, tmpVec.y * s, tmpVec.z * s],
        radius: tmpSphere.radius * s,
      }
      return { ...h, position: local }
    })

    return {
      scene: cloned,
      scale: s,
      hotspots: resolved,
      markerSize: maxDim * 0.02,
      focusPoints: fp,
      modelRadius,
      meshNames,
    }
  }, [rawScene])

  useEffect(() => {
    onFocusPoints?.({ points: focusPoints, modelRadius, meshNames })
  }, [focusPoints, modelRadius, meshNames, onFocusPoints])

  useFrame((_, delta) => {
    if (groupRef.current && autoRotate && !hovered) {
      groupRef.current.rotation.y += delta * 0.3
    }
  })

  return (
    <group ref={groupRef} scale={scale}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onClick={(e: ThreeEvent<MouseEvent>) => {
        if (e.object === e.eventObject) setActiveHotspot(null)
      }}
    >
      <primitive object={scene} />

      {showHotspots && hotspots.map((hotspot) => (
        <HotspotPing
          key={hotspot.id}
          hotspot={hotspot}
          markerSize={markerSize}
          isActive={activeHotspot?.id === hotspot.id}
          onClick={() =>
            setActiveHotspot(activeHotspot?.id === hotspot.id ? null : hotspot)
          }
        />
      ))}
    </group>
  )
}

function HotspotPing({
  hotspot,
  markerSize,
  isActive,
  onClick,
}: {
  hotspot: HotspotInfo
  markerSize: number
  isActive: boolean
  onClick: () => void
}) {
  const meshRef = useRef<THREE.Mesh>(null)

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.scale.setScalar(
        1 + Math.sin(state.clock.elapsedTime * 3) * 0.18
      )
    }
  })

  return (
    <mesh
      ref={meshRef}
      position={hotspot.position}
      onClick={(e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation()
        onClick()
      }}
      onPointerOver={() => { document.body.style.cursor = 'pointer' }}
      onPointerOut={() => { document.body.style.cursor = 'auto' }}
    >
      <sphereGeometry args={[markerSize, 16, 16]} />
      <meshStandardMaterial
        color="#22c55e"
        emissive="#22c55e"
        emissiveIntensity={isActive ? 1.2 : 0.5}
        transparent
        opacity={isActive ? 1 : 0.75}
      />
      {isActive && (
        <Html center style={{ pointerEvents: 'all' }}>
          <HotspotTooltip hotspot={hotspot} onClose={onClick} />
        </Html>
      )}
    </mesh>
  )
}

function HotspotTooltip({ hotspot, onClose }: { hotspot: HotspotInfo; onClose: () => void }) {
  return (
    <div style={{
      background: 'rgba(10,10,10,0.95)',
      border: '1px solid rgba(34,197,94,0.4)',
      borderRadius: '12px',
      padding: '14px 16px',
      minWidth: '200px',
      boxShadow: '0 8px 32px rgba(0,0,0,0.6)',
      pointerEvents: 'all',
      position: 'relative',
      fontFamily: 'system-ui, sans-serif',
    }}>
      <button onClick={(e) => { e.stopPropagation(); onClose() }} style={{
        position: 'absolute', top: 8, right: 10,
        background: 'none', border: 'none',
        color: 'rgba(255,255,255,0.5)', cursor: 'pointer', fontSize: '16px',
      }}>×</button>
      <p style={{ color: '#22c55e', fontWeight: 700, fontSize: '13px', marginBottom: 4 }}>{hotspot.title}</p>
      <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '11px', marginBottom: 10 }}>{hotspot.description}</p>
      <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
        {hotspot.services.map((s) => (
          <li key={s} style={{ color: 'rgba(255,255,255,0.85)', fontSize: '11px', padding: '3px 0 3px 12px', position: 'relative' }}>
            <span style={{ position: 'absolute', left: 0, color: '#22c55e' }}>›</span>
            {s}
          </li>
        ))}
      </ul>
    </div>
  )
}

useGLTF.preload('/models/sports_bike.glb')
