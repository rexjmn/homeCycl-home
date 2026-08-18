'use client'

import { useRef, useEffect, useState, useMemo, Suspense, Component, type ReactNode, type ErrorInfo } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment } from '@react-three/drei'
import * as THREE from 'three'
import { BikeModel } from '@/components/three/BikeModel'
import type { FocusPoints, BikeFocusData } from '@/lib/three/bikeFocus'
import { BIKE_HOTSPOTS } from '@/lib/constants/hotspots'

// ─── Types ─────────────────────────────────────────────────────────────────────
interface Chapter {
  id: string
  p: number
  pos: [number, number, number]
  look: [number, number, number]
  badge?: string
  title?: string
  desc?: string
  services?: string[]
}

// ─── Scroll keyframes ───────────────────────────────────────────────────────────
// Les chapitres de service sont générés à partir de BIKE_HOTSPOTS (source
// unique). La caméra cible le centre réel de chaque pièce (useBikeFocus).

// Plage de scroll réservée aux chapitres de service (hors hero / outro).
const SERVICE_START = 0.1
const SERVICE_END = 0.92

const SERVICE_CHAPTERS: Chapter[] = BIKE_HOTSPOTS.map((h, i, arr) => {
  const t = arr.length > 1 ? i / (arr.length - 1) : 0.5
  return {
    id: h.id,
    p: SERVICE_START + t * (SERVICE_END - SERVICE_START),
    pos: [0, 0, 0],
    look: [0, 0, 0],
    badge: String(i + 1).padStart(2, '0'),
    title: h.title,
    desc: h.description,
    services: h.services,
  }
})

const CHAPTERS: Chapter[] = [
  { id: 'hero', p: 0, pos: [3.0, 1.0, 4.5], look: [0, 0, 0] },
  ...SERVICE_CHAPTERS,
  { id: 'outro', p: 1, pos: [3.0, 1.0, 4.5], look: [0, 0, 0] },
]

// Écart de progression entre deux chapitres de service (pour la détection
// du chapitre actif).
const CHAPTER_GAP =
  SERVICE_CHAPTERS.length > 1
    ? (SERVICE_END - SERVICE_START) / (SERVICE_CHAPTERS.length - 1)
    : 0.2

// Angle de vue (direction pièce → caméra) + niveau de zoom par pièce.
// `zoom` est multiplié par le RAYON DU MODÈLE entier (pas de la pièce) : comme
// les pièces se chevauchent et occupent presque tout le modèle, la distance
// doit rester > rayon du modèle pour que la caméra ne pénètre pas dans la bici.
// Plus `zoom` est petit, plus la pièce est cadrée serré.
const CAM_VIEWS: Record<string, { dir: [number, number, number]; zoom: number }> = {
  wheels:       { dir: [0.4,  0.25, 1.0], zoom: 1.6 },
  brakes:       { dir: [1.0,  0.35, 0.8], zoom: 1.5 },
  handlebar:    { dir: [-0.4, 0.45, 0.9], zoom: 1.35 },
  frame:        { dir: [0.3,  0.35, 1.0], zoom: 1.8 },
  suspension:   { dir: [0.9,  0.3,  0.7], zoom: 1.5 },
  transmission: { dir: [-0.8, 0.3,  0.8], zoom: 1.35 },
  chain:        { dir: [-0.9, 0.18, 0.7], zoom: 0.85 },
  seat:         { dir: [-0.3, 0.6,  1.0], zoom: 1.45 },
}

const OVERVIEW_DIR = new THREE.Vector3(0.6, 0.32, 0.9).normalize()
const UP = new THREE.Vector3(0, 1, 0)
// décalage horizontal du sujet vers la droite de l'écran (× rayon du modèle).
const RIGHT_SHIFT = 0.32

interface ResolvedKeyframe { p: number; pos: THREE.Vector3; look: THREE.Vector3 }

// Décale la cible de regard vers la GAUCHE du sujet pour que celui-ci apparaisse
// à DROITE de l'écran (on calcule l'axe « droite » propre à chaque vue).
function shiftSubjectRight(pos: THREE.Vector3, look: THREE.Vector3, amount: number): THREE.Vector3 {
  const viewDir = look.clone().sub(pos).normalize()
  const right = new THREE.Vector3().crossVectors(viewDir, UP).normalize()
  return look.clone().addScaledVector(right, -amount)
}

function buildKeyframes(focus: FocusPoints, modelRadius: number): ResolvedKeyframe[] {
  const r = modelRadius > 0 ? modelRadius : 1.5
  const shift = r * RIGHT_SHIFT
  const overviewPos = OVERVIEW_DIR.clone().multiplyScalar(r * 2.3)
  const overviewLook = new THREE.Vector3(0, 0, 0)

  return CHAPTERS.map((c) => {
    const fp = focus[c.id]
    const view = CAM_VIEWS[c.id]
    if (fp && view) {
      const center = new THREE.Vector3(...fp.center)
      const dir = new THREE.Vector3(...view.dir).normalize()
      // distance basée sur le rayon du modèle → caméra toujours à l'extérieur.
      const distance = r * view.zoom
      const pos = center.clone().add(dir.multiplyScalar(distance))
      return { p: c.p, pos, look: shiftSubjectRight(pos, center, shift) }
    }
    // hero / outro / repli : vue d'ensemble
    return { p: c.p, pos: overviewPos.clone(), look: shiftSubjectRight(overviewPos, overviewLook, shift) }
  })
}

function easeInOut(t: number) { return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t }

function getCameraAt(p: number, keyframes: ResolvedKeyframe[]) {
  for (let i = 0; i < keyframes.length - 1; i++) {
    const a = keyframes[i], b = keyframes[i + 1]
    if (p >= a.p && p <= b.p) {
      const t = easeInOut((p - a.p) / (b.p - a.p))
      return {
        pos: a.pos.clone().lerp(b.pos, t),
        look: a.look.clone().lerp(b.look, t),
      }
    }
  }
  const last = keyframes[keyframes.length - 1]
  return { pos: last.pos.clone(), look: last.look.clone() }
}

function getScrollProgress(el: HTMLElement | null): number {
  if (!el) return 0
  const { top, height } = el.getBoundingClientRect()
  const scrollable = height - window.innerHeight
  if (scrollable <= 0) return 0
  return Math.max(0, Math.min(1, -top / scrollable))
}

function CameraRig({
  sectionRef,
  focusPoints,
  modelRadius,
}: {
  sectionRef: React.RefObject<HTMLElement | null>
  focusPoints: FocusPoints
  modelRadius: number
}) {
  const { camera } = useThree()
  const keyframes = useMemo(() => buildKeyframes(focusPoints, modelRadius), [focusPoints, modelRadius])
  // cible de regard lissée (évite toute math de quaternion qui pourrait donner NaN)
  const lookRef = useRef(new THREE.Vector3(0, 0, 0))

  useFrame((_, delta) => {
    // Le progress est échantillonné par frame depuis le DOM (et non via un état
    // React), ce qui découple la caméra du throttling des événements de scroll.
    const p = getScrollProgress(sectionRef.current)
    const { pos, look } = getCameraAt(p, keyframes)

    // Amortissement exponentiel indépendant du framerate → transition fluide.
    const a = 1 - Math.exp(-5 * Math.min(delta, 0.1))
    camera.position.lerp(pos, a)
    lookRef.current.lerp(look, a)
    camera.lookAt(lookRef.current)
  })

  return null
}

class SceneBoundary extends Component<{ children: ReactNode }, { err: string | null }> {
  state = { err: null }
  static getDerivedStateFromError(e: Error) { return { err: e.message } }
  componentDidCatch(e: Error, i: ErrorInfo) { console.error('[HomeExperience]', e, i) }
  render() {
    if (this.state.err) return (
      <div style={{ position: 'absolute', bottom: 16, left: 16, background: 'rgba(255,0,0,0.15)', color: '#f87171', padding: '8px 12px', borderRadius: 8, fontSize: 11, zIndex: 99 }}>
        3D Error: {this.state.err}
      </div>
    )
    return this.props.children
  }
}

function getActiveChapter(progress: number): Chapter | null {
  if (progress < SERVICE_START - CHAPTER_GAP * 0.5) return null
  let best: Chapter | null = null
  let bestDist = Infinity
  const threshold = CHAPTER_GAP * 0.55
  for (const c of SERVICE_CHAPTERS) {
    const d = Math.abs(progress - c.p)
    if (d < threshold && d < bestDist) { best = c; bestDist = d }
  }
  return best
}

const STATS = [
  { value: '68 ans', label: "d'expérience" },
  { value: '2 400+', label: 'vélos réparés' },
  { value: '4.9★',   label: 'note client' },
]

export default function HomeExperience() {
  const sectionRef = useRef<HTMLElement>(null)
  const [progress, setProgress] = useState(0)
  const [mounted, setMounted] = useState(false)
  const [focus, setFocus] = useState<BikeFocusData>({ points: {}, modelRadius: 1.5, meshNames: [] })

  useEffect(() => { setMounted(true) }, [])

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

  const isHero = progress < SERVICE_START - CHAPTER_GAP * 0.5
  const activeChapter = getActiveChapter(progress)
  const activeIdx = activeChapter ? SERVICE_CHAPTERS.indexOf(activeChapter) : -1

  return (
    <section ref={sectionRef} style={{ height: '900vh', position: 'relative' }}>

      {/* ── Sticky frame ── */}
      <div style={{ position: 'sticky', top: 0, height: '100vh', background: '#0a0a0a' }}>

        {/* Grid */}
        <div style={{ position: 'absolute', inset: 0, zIndex: 0, pointerEvents: 'none', backgroundImage: 'linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px)', backgroundSize: '64px 64px', maskImage: 'radial-gradient(ellipse 80% 80% at 50% 50%, black 30%, transparent 80%)', WebkitMaskImage: 'radial-gradient(ellipse 80% 80% at 50% 50%, black 30%, transparent 80%)' }} />

        {/* Glow */}
        <div style={{ position: 'absolute', top: '40%', left: '55%', width: 600, height: 600, borderRadius: '50%', background: 'rgba(34,197,94,0.07)', filter: 'blur(130px)', transform: 'translate(-50%,-50%)', zIndex: 0, pointerEvents: 'none' }} />

        {/* ── 3D Canvas — absolute, fills frame, z:1 ── */}
        {mounted && (
          <SceneBoundary>
            <Canvas
              camera={{ position: [3, 1.0, 4.5], fov: 45 }}
              gl={{ alpha: true, antialias: true }}
              style={{ position: 'absolute', inset: 0, zIndex: 1, width: '100%', height: '100%' }}
              onCreated={({ camera }) => {
                camera.lookAt(0, 0.3, 0)
              }}
            >
              <ambientLight intensity={0.5} />
              <directionalLight position={[-3, 4, 2]} intensity={2.5} color="#fff8e7" />
              <directionalLight position={[4, 1, -1]} intensity={0.7} color="#c8d8ff" />
              <directionalLight position={[0, -1, -4]} intensity={1.2} color="#22c55e" />
              <Environment preset="city" />
              <CameraRig sectionRef={sectionRef} focusPoints={focus.points} modelRadius={focus.modelRadius} />
              <Suspense fallback={null}>
                <BikeModel autoRotate={false} showHotspots={false} onFocusPoints={setFocus} />
              </Suspense>
            </Canvas>
          </SceneBoundary>
        )}

        {/* ── Hero text — LEFT half, z:10, fades out after hero phase ── */}
        <div style={{
          position: 'absolute', top: 0, left: 0, bottom: 0,
          width: '50%', zIndex: 10,
          display: 'flex', alignItems: 'center',
          paddingLeft: 'clamp(48px, 5vw, 130px)', paddingTop: 80,
          opacity: isHero ? 1 : 0,
          transform: isHero ? 'translateY(0)' : 'translateY(-20px)',
          transition: 'opacity 0.6s ease, transform 0.6s ease',
          pointerEvents: isHero ? 'auto' : 'none',
        }}>
          <div>
            <div style={{ marginBottom: 'clamp(28px, 2vw, 44px)' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: 'clamp(8px,0.55vw,12px) clamp(16px,1.1vw,24px)', borderRadius: 999, border: '1px solid rgba(34,197,94,0.25)', background: 'rgba(34,197,94,0.1)', color: '#22c55e', fontSize: 'clamp(12px, 0.85vw, 18px)', fontWeight: 500, letterSpacing: '0.05em' }}>
                <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#22c55e', display: 'inline-block' }} />
                LeCycleLyonnais · 68 ans d&apos;expertise à Lyon
              </span>
            </div>
            <h1 style={{ margin: '0 0 clamp(24px, 1.6vw, 36px)', fontSize: 'clamp(36px, 4.5vw, 84px)', fontWeight: 700, color: 'white', fontFamily: 'var(--font-heading)', lineHeight: 1.06, letterSpacing: '-0.02em' }}>
              Votre vélo,{' '}
              <span style={{ background: 'linear-gradient(135deg, #22c55e, #4ade80, #22c55e)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                réparé
              </span>
              <br />chez vous.
            </h1>
            <p style={{ margin: '0 0 clamp(32px, 2vw, 48px)', fontSize: 'clamp(17px, 1.15vw, 25px)', lineHeight: 1.75, color: 'rgba(255,255,255,0.55)', maxWidth: 'clamp(380px, 30vw, 560px)' }}>
              Intervention à domicile pour l&apos;entretien et la réparation de votre vélo classique ou électrique (VAE).
            </p>
            <div style={{ display: 'flex', gap: 'clamp(12px, 0.8vw, 18px)', flexWrap: 'wrap', marginBottom: 'clamp(40px, 2.6vw, 60px)' }}>
              <a href="#contact" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: 'clamp(13px,0.9vw,18px) clamp(26px,1.8vw,38px)', borderRadius: 999, background: '#22c55e', color: '#000', fontWeight: 600, fontSize: 'clamp(14px, 1vw, 20px)', textDecoration: 'none', cursor: 'pointer', boxShadow: '0 8px 32px rgba(34,197,94,0.25)' }}>
                Prendre RDV →
              </a>
              <a href="#services" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: 'clamp(13px,0.9vw,18px) clamp(26px,1.8vw,38px)', borderRadius: 999, border: '1px solid rgba(255,255,255,0.12)', color: 'rgba(255,255,255,0.8)', fontSize: 'clamp(14px, 1vw, 20px)', textDecoration: 'none', cursor: 'pointer' }}>
                Nos services
              </a>
            </div>
            <div style={{ display: 'flex', gap: 'clamp(28px, 2vw, 44px)', paddingTop: 'clamp(20px, 1.3vw, 30px)', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
              {STATS.map(s => (
                <div key={s.label} style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <span style={{ fontSize: 'clamp(22px, 1.6vw, 34px)', fontWeight: 700, color: 'white', fontFamily: 'var(--font-heading)' }}>{s.value}</span>
                  <span style={{ fontSize: 'clamp(11px, 0.8vw, 16px)', color: 'rgba(255,255,255,0.35)' }}>{s.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── Service badge (top center, appears after hero) ── */}
        <div style={{ position: 'absolute', top: 'clamp(36px, 2.5vw, 56px)', left: 0, right: 0, display: 'flex', justifyContent: 'center', zIndex: 10, pointerEvents: 'none', opacity: !isHero ? 1 : 0, transition: 'opacity 0.5s ease' }}>
          <span style={{ padding: 'clamp(8px,0.55vw,12px) clamp(20px,1.4vw,30px)', borderRadius: 999, border: '1px solid rgba(34,197,94,0.2)', background: 'rgba(34,197,94,0.08)', color: '#22c55e', fontSize: 'clamp(11px, 0.8vw, 16px)', fontWeight: 500, letterSpacing: '0.15em', textTransform: 'uppercase' }}>
            Explorez votre vélo
          </span>
        </div>

        {/* ── Service chapter panel (bottom-left) ── */}
        <div style={{
          position: 'absolute', bottom: 'clamp(56px, 4.5vw, 96px)', left: 'clamp(48px, 4vw, 110px)', zIndex: 10,
          maxWidth: 'clamp(320px, 24vw, 480px)', padding: 'clamp(24px, 1.6vw, 38px) clamp(28px, 1.9vw, 44px)', borderRadius: 'clamp(16px, 1vw, 22px)',
          background: 'rgba(10,10,10,0.9)', border: '1px solid rgba(34,197,94,0.18)',
          backdropFilter: 'blur(24px)', WebkitBackdropFilter: 'blur(24px)',
          boxShadow: '0 12px 48px rgba(0,0,0,0.55)',
          opacity: activeChapter ? 1 : 0,
          transform: activeChapter ? 'translateY(0)' : 'translateY(16px)',
          transition: 'opacity 0.45s ease, transform 0.45s ease',
          pointerEvents: activeChapter ? 'auto' : 'none',
        }}>
          {activeChapter && (
            <>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 'clamp(10px, 0.7vw, 16px)' }}>
                <span style={{ fontSize: 'clamp(10px, 0.72vw, 15px)', fontWeight: 700, letterSpacing: '0.2em', color: '#22c55e', opacity: 0.6 }}>{activeChapter.badge}</span>
                <div style={{ flex: 1, height: 1, background: 'rgba(34,197,94,0.15)' }} />
              </div>
              <h3 style={{ margin: '0 0 clamp(10px, 0.7vw, 16px)', fontSize: 'clamp(20px, 1.5vw, 32px)', fontWeight: 700, color: 'white', fontFamily: 'var(--font-heading)', lineHeight: 1.1 }}>{activeChapter.title}</h3>
              <p style={{ margin: '0 0 clamp(16px, 1.1vw, 24px)', fontSize: 'clamp(13px, 0.95vw, 19px)', lineHeight: 1.7, color: 'rgba(255,255,255,0.48)' }}>{activeChapter.desc}</p>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 'clamp(7px, 0.5vw, 11px)' }}>
                {activeChapter.services?.map(s => (
                  <li key={s} style={{ display: 'flex', alignItems: 'center', gap: 9, fontSize: 'clamp(12.5px, 0.9vw, 18px)', color: 'rgba(255,255,255,0.72)' }}>
                    <span style={{ color: '#22c55e', flexShrink: 0 }}>›</span>{s}
                  </li>
                ))}
              </ul>
              <div style={{ marginTop: 'clamp(18px, 1.2vw, 26px)', paddingTop: 'clamp(16px, 1vw, 22px)', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                <a href="#contact" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 'clamp(12px, 0.9vw, 17px)', fontWeight: 600, color: '#22c55e', textDecoration: 'none', cursor: 'pointer' }}>Prendre RDV →</a>
              </div>
            </>
          )}
        </div>

        {/* ── Dot navigation (right side) ── */}
        <div style={{ position: 'absolute', right: 'clamp(28px, 2vw, 48px)', top: '50%', transform: 'translateY(-50%)', display: 'flex', flexDirection: 'column', gap: 'clamp(16px, 1.1vw, 24px)', zIndex: 10, alignItems: 'center', opacity: !isHero ? 1 : 0, transition: 'opacity 0.5s ease', pointerEvents: 'none' }}>
          {SERVICE_CHAPTERS.map((c, i) => (
            <div key={c.id} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              {i === activeIdx && <span style={{ fontSize: 'clamp(9px, 0.65vw, 13px)', color: '#22c55e', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', opacity: 0.7, whiteSpace: 'nowrap' }}>{c.badge}</span>}
              <div style={{ width: i === activeIdx ? 'clamp(8px,0.6vw,12px)' : 'clamp(4px,0.3vw,6px)', height: i === activeIdx ? 'clamp(8px,0.6vw,12px)' : 'clamp(4px,0.3vw,6px)', borderRadius: '50%', background: i === activeIdx ? '#22c55e' : 'rgba(255,255,255,0.18)', boxShadow: i === activeIdx ? '0 0 10px rgba(34,197,94,0.8)' : 'none', transition: 'all 0.35s ease' }} />
            </div>
          ))}
        </div>

        {/* ── Progress bar ── */}
        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 2, background: 'rgba(255,255,255,0.06)', zIndex: 10 }}>
          <div style={{ height: '100%', width: `${progress * 100}%`, background: 'linear-gradient(90deg, #22c55e, #4ade80)', transition: 'width 0.06s linear' }} />
        </div>

        {/* ── Scroll hint ── */}
        <div style={{ position: 'absolute', bottom: 24, left: '50%', transform: 'translateX(-50%)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, pointerEvents: 'none', zIndex: 10, opacity: progress < 0.04 ? 1 : 0, transition: 'opacity 0.4s ease' }}>
          <span style={{ color: 'rgba(255,255,255,0.22)', fontSize: 10, letterSpacing: '0.2em', textTransform: 'uppercase' }}>Défiler</span>
          <div style={{ width: 1, height: 28, background: 'linear-gradient(to bottom, rgba(255,255,255,0.22), transparent)' }} />
        </div>

      </div>
    </section>
  )
}
