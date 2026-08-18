'use client'

import { useRef, useEffect, useState, Suspense, Component, type ReactNode, type ErrorInfo } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment } from '@react-three/drei'
import * as THREE from 'three'
import { BikeModel } from '@/components/three/BikeModel'

// ─── Types ─────────────────────────────────────────────────────────────────────
interface Chapter {
  id: string
  p: number
  pos: [number, number, number]
  look: [number, number, number]
  badge: string
  title: string
  desc: string
  services: string[]
}

interface KeyFrame {
  id: string
  p: number
  pos: [number, number, number]
  look: [number, number, number]
}

// ─── Camera keyframes ──────────────────────────────────────────────────────────
const KEYFRAMES: KeyFrame[] = [
  { id: 'overview',  p: 0,    pos: [3.0,  1.0,  4.5], look: [0,    0.3,  0]   },
  { id: 'wheels',    p: 0.25, pos: [0.2, -0.5,  2.2], look: [0,   -0.3,  0]   },
  { id: 'brakes',    p: 0.55, pos: [1.5,  0.6,  2.0], look: [0.4,  0.5,  0.1] },
  { id: 'handlebar', p: 0.80, pos: [-0.8, 1.2,  2.0], look: [-0.1, 0.8,  0.3] },
  { id: 'outro',     p: 1,    pos: [3.0,  1.0,  4.5], look: [0,    0.3,  0]   },
]

const CHAPTERS: Chapter[] = [
  { id: 'wheels',    p: 0.25, pos: [0.2, -0.5, 2.2],  look: [0, -0.3, 0],     badge: '01', title: 'Roues & Pneus',      desc: 'Chambres à air, pneus, voilage — remis à neuf pour une traction parfaite.',  services: ['Remplacement chambre à air', 'Changement de pneu', 'Truing & équilibrage'] },
  { id: 'brakes',    p: 0.55, pos: [1.5, 0.6, 2.0],   look: [0.4, 0.5, 0.1],  badge: '02', title: 'Freinage',            desc: 'Un freinage précis et sûr, quel que soit le terrain ou le type de frein.',    services: ['Réglage & purge hydraulique', 'Plaquettes & patins', 'Câbles & gaines'] },
  { id: 'handlebar', p: 0.80, pos: [-0.8, 1.2, 2.0],  look: [-0.1, 0.8, 0.3], badge: '03', title: 'Guidon & Commandes', desc: 'Ergonomie et contrôle optimaux pour toutes vos sorties.',                       services: ['Réglage position & hauteur', 'Poignées & grip', 'Dérailleur avant'] },
]

// ─── Helpers ───────────────────────────────────────────────────────────────────
function easeInOut(t: number): number {
  return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t
}

function getKeyframe(progress: number): { pos: THREE.Vector3; look: THREE.Vector3 } {
  for (let i = 0; i < KEYFRAMES.length - 1; i++) {
    const a = KEYFRAMES[i]
    const b = KEYFRAMES[i + 1]
    if (progress >= a.p && progress <= b.p) {
      const t = easeInOut((progress - a.p) / (b.p - a.p))
      return {
        pos:  new THREE.Vector3(a.pos[0]  + (b.pos[0]  - a.pos[0])  * t, a.pos[1]  + (b.pos[1]  - a.pos[1])  * t, a.pos[2]  + (b.pos[2]  - a.pos[2])  * t),
        look: new THREE.Vector3(a.look[0] + (b.look[0] - a.look[0]) * t, a.look[1] + (b.look[1] - a.look[1]) * t, a.look[2] + (b.look[2] - a.look[2]) * t),
      }
    }
  }
  const last = KEYFRAMES[KEYFRAMES.length - 1]
  return {
    pos:  new THREE.Vector3(...last.pos),
    look: new THREE.Vector3(...last.look),
  }
}

function getActiveChapter(progress: number): Chapter | null {
  let best: Chapter | null = null
  let bestDist = Infinity
  for (const chapter of CHAPTERS) {
    const dist = Math.abs(progress - chapter.p)
    if (dist < 0.13 && dist < bestDist) {
      best = chapter
      bestDist = dist
    }
  }
  return best
}

// ─── Camera rig (reads DOM directly per frame) ─────────────────────────────────
const _dummy = new THREE.Object3D()

function CameraRig({ sectionRef }: { sectionRef: React.RefObject<HTMLDivElement | null> }) {
  const { camera } = useThree()

  useFrame(() => {
    const el = sectionRef.current
    if (!el) return
    const { top, height } = el.getBoundingClientRect()
    const scrollable = height - window.innerHeight
    if (scrollable <= 0) return
    const progress = Math.max(0, Math.min(1, -top / scrollable))

    const { pos, look } = getKeyframe(progress)
    camera.position.lerp(pos, 0.06)
    _dummy.position.copy(camera.position)
    _dummy.lookAt(look)
    camera.quaternion.slerp(_dummy.quaternion, 0.06)
  })

  return null
}

// ─── Error boundary ────────────────────────────────────────────────────────────
class SceneBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  constructor(props: { children: ReactNode }) {
    super(props)
    this.state = { hasError: false }
  }
  static getDerivedStateFromError(): { hasError: boolean } { return { hasError: true } }
  componentDidCatch(e: Error, i: ErrorInfo): void { console.error('[BikeScrollSection]', e, i) }
  render(): ReactNode {
    if (this.state.hasError) return <div style={{ color: 'red', padding: 16 }}>3D Error</div>
    return this.props.children
  }
}

// ─── Text panel ───────────────────────────────────────────────────────────────
function ChapterPanel({ chapter, visible }: { chapter: Chapter | null; visible: boolean }) {
  return (
    <div style={{
      position: 'absolute', bottom: 56, left: 48,
      maxWidth: 320, padding: '24px 28px',
      borderRadius: 16,
      background: 'rgba(10,10,10,0.9)',
      border: '1px solid rgba(34,197,94,0.18)',
      backdropFilter: 'blur(24px)',
      WebkitBackdropFilter: 'blur(24px)',
      boxShadow: '0 12px 48px rgba(0,0,0,0.55)',
      opacity: visible && chapter ? 1 : 0,
      transform: visible && chapter ? 'translateY(0)' : 'translateY(16px)',
      transition: 'opacity 0.45s ease, transform 0.45s ease',
      pointerEvents: visible && chapter ? 'auto' : 'none',
    }}>
      {chapter && (
        <>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
            <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.2em', color: '#22c55e', opacity: 0.6 }}>
              {chapter.badge}
            </span>
            <div style={{ flex: 1, height: 1, background: 'rgba(34,197,94,0.15)' }} />
          </div>
          <h3 style={{ margin: '0 0 10px', fontSize: 20, fontWeight: 700, color: 'white', fontFamily: 'var(--font-heading)', lineHeight: 1.1 }}>
            {chapter.title}
          </h3>
          <p style={{ margin: '0 0 16px', fontSize: 13, lineHeight: 1.7, color: 'rgba(255,255,255,0.48)' }}>
            {chapter.desc}
          </p>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 7 }}>
            {chapter.services.map((s) => (
              <li key={s} style={{ display: 'flex', alignItems: 'center', gap: 9, fontSize: 12.5, color: 'rgba(255,255,255,0.72)' }}>
                <span style={{ color: '#22c55e', flexShrink: 0 }}>›</span>
                {s}
              </li>
            ))}
          </ul>
          <div style={{ marginTop: 18, paddingTop: 16, borderTop: '1px solid rgba(255,255,255,0.06)' }}>
            <a href="#contact" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 600, color: '#22c55e', textDecoration: 'none', cursor: 'pointer' }}>
              Prendre RDV →
            </a>
          </div>
        </>
      )}
    </div>
  )
}

// ─── Main export ───────────────────────────────────────────────────────────────
export default function BikeScrollSection() {
  const sectionRef = useRef<HTMLDivElement>(null)
  const [progress, setProgress] = useState(0)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (!mounted) return
    const update = () => {
      const el = sectionRef.current
      if (!el) return
      const { top, height } = el.getBoundingClientRect()
      const scrollable = height - window.innerHeight
      if (scrollable <= 0) return
      setProgress(Math.max(0, Math.min(1, -top / scrollable)))
    }
    window.addEventListener('scroll', update, { passive: true })
    update()
    return () => window.removeEventListener('scroll', update)
  }, [mounted])

  const activeChapter = getActiveChapter(progress)
  const activeIdx = activeChapter ? CHAPTERS.indexOf(activeChapter) : -1

  return (
    <section id="services" ref={sectionRef} style={{ height: '450vh', position: 'relative' }}>
      <div style={{ position: 'sticky', top: 0, height: '100vh', overflow: 'hidden', background: '#0a0a0a' }}>

        {/* Grid background */}
        <div style={{
          position: 'absolute', inset: 0, pointerEvents: 'none',
          backgroundImage: 'linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px)',
          backgroundSize: '64px 64px',
          maskImage: 'radial-gradient(ellipse 80% 80% at 50% 50%, black 30%, transparent 80%)',
          WebkitMaskImage: 'radial-gradient(ellipse 80% 80% at 50% 50%, black 30%, transparent 80%)',
        }} />

        {/* Glow orb */}
        <div style={{ position: 'absolute', top: '40%', left: '50%', width: 500, height: 500, borderRadius: '50%', background: 'rgba(34,197,94,0.055)', filter: 'blur(120px)', transform: 'translate(-50%, -50%)', pointerEvents: 'none' }} />

        {/* Canvas */}
        {mounted && (
          <SceneBoundary>
            <Canvas
              camera={{ position: [3, 1.0, 4.5], fov: 45 }}
              gl={{ alpha: true, antialias: true }}
              style={{ position: 'absolute', inset: 0, background: 'transparent' }}
            >
              <ambientLight intensity={0.3} />
              <directionalLight position={[-3, 4, 2]} intensity={2.5} color="#fff8e7" />
              <directionalLight position={[4, 1, -1]} intensity={0.7} color="#c8d8ff" />
              <directionalLight position={[0, -1, -4]} intensity={1.2} color="#22c55e" />
              <Environment preset="city" />
              <CameraRig sectionRef={sectionRef} />
              <Suspense fallback={null}>
                <BikeModel autoRotate={false} showHotspots={false} />
              </Suspense>
            </Canvas>
          </SceneBoundary>
        )}

        {/* Section badge */}
        <div style={{ position: 'absolute', top: 36, left: 0, right: 0, display: 'flex', justifyContent: 'center', pointerEvents: 'none', zIndex: 10 }}>
          <span style={{ padding: '8px 20px', borderRadius: 999, border: '1px solid rgba(34,197,94,0.2)', background: 'rgba(34,197,94,0.08)', color: '#22c55e', fontSize: 11, fontWeight: 500, letterSpacing: '0.15em', textTransform: 'uppercase' }}>
            Explorez votre vélo
          </span>
        </div>

        {/* Dot navigation */}
        <div style={{ position: 'absolute', right: 28, top: '50%', transform: 'translateY(-50%)', display: 'flex', flexDirection: 'column', gap: 16, pointerEvents: 'none', alignItems: 'center', zIndex: 10 }}>
          {CHAPTERS.map((ch, i) => (
            <div key={ch.id} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              {i === activeIdx && (
                <span style={{ fontSize: 9, color: '#22c55e', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', opacity: 0.7, whiteSpace: 'nowrap' }}>
                  {ch.badge}
                </span>
              )}
              <div style={{
                width: i === activeIdx ? 8 : 4,
                height: i === activeIdx ? 8 : 4,
                borderRadius: '50%',
                background: i === activeIdx ? '#22c55e' : 'rgba(255,255,255,0.18)',
                boxShadow: i === activeIdx ? '0 0 10px rgba(34,197,94,0.8)' : 'none',
                transition: 'all 0.35s ease',
              }} />
            </div>
          ))}
        </div>

        {/* Progress bar */}
        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 2, background: 'rgba(255,255,255,0.06)', zIndex: 10 }}>
          <div style={{ height: '100%', width: `${progress * 100}%`, background: 'linear-gradient(90deg, #22c55e, #4ade80)', transition: 'width 0.06s linear' }} />
        </div>

        {/* Chapter text panel */}
        <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 10 }}>
          <ChapterPanel chapter={activeChapter} visible={!!activeChapter} />
        </div>

        {/* Scroll hint */}
        <div style={{
          position: 'absolute', bottom: 24, left: '50%', transform: 'translateX(-50%)',
          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
          pointerEvents: 'none', zIndex: 10,
          opacity: progress < 0.04 ? 1 : 0, transition: 'opacity 0.4s ease',
        }}>
          <span style={{ color: 'rgba(255,255,255,0.22)', fontSize: 10, letterSpacing: '0.2em', textTransform: 'uppercase' }}>Défiler</span>
          <div style={{ width: 1, height: 28, background: 'linear-gradient(to bottom, rgba(255,255,255,0.22), transparent)' }} />
        </div>

      </div>
    </section>
  )
}
