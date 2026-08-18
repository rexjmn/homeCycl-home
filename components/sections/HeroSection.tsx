'use client'

import { useEffect, useRef } from 'react'
import BikeScene from '@/components/three/BikeScene'
import { BIKE_HOTSPOTS } from '@/lib/constants/hotspots'

const STATS = [
  { value: '68 ans', label: "d'expérience" },
  { value: '2 400+', label: 'vélos réparés' },
  { value: '4.9★', label: 'note client' },
]

const HOTSPOT_LABELS = BIKE_HOTSPOTS.map((h) => h.label)

export default function HeroSection() {
  const badgeRef = useRef<HTMLDivElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const subRef = useRef<HTMLParagraphElement>(null)
  const ctasRef = useRef<HTMLDivElement>(null)
  const statsRef = useRef<HTMLDivElement>(null)
  const sceneRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // Load GSAP dynamically — if it fails, page is still visible
    import('gsap').then(({ gsap: g }) => {
      import('gsap/ScrollTrigger').then(({ ScrollTrigger }) => {
        g.registerPlugin(ScrollTrigger)

        const elems = [
          badgeRef.current,
          headingRef.current,
          subRef.current,
          ctasRef.current,
        ].filter(Boolean)

        const stats = statsRef.current?.querySelectorAll('.stat-item') ?? []

        g.set(elems, { opacity: 0, y: 28 })
        g.set(stats, { opacity: 0, y: 16 })
        g.set(sceneRef.current, { opacity: 0, x: 40 })

        const tl = g.timeline({ defaults: { ease: 'power3.out' }, delay: 0.15 })
        tl.to(elems, { opacity: 1, y: 0, duration: 0.7, stagger: 0.12 })
          .to(stats, { opacity: 1, y: 0, stagger: 0.1, duration: 0.5 }, '-=0.4')
          .to(sceneRef.current, { opacity: 1, x: 0, duration: 0.9, ease: 'power3.out' }, 0.25)
      })
    }).catch(() => {
      // GSAP failed to load — elements remain visible via default CSS
    })
  }, [])

  return (
    <section className="relative min-h-screen flex items-center overflow-hidden bg-[#0a0a0a]">
      {/* Grid background */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: `linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)`,
          backgroundSize: '64px 64px',
          maskImage: 'radial-gradient(ellipse 80% 80% at 50% 50%, black 20%, transparent 80%)',
          WebkitMaskImage: 'radial-gradient(ellipse 80% 80% at 50% 50%, black 20%, transparent 80%)',
        }}
      />

      {/* Glow orbs */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/3 left-1/4 w-150 h-150 rounded-full bg-[#22c55e]/6 blur-[140px]" />
        <div className="absolute bottom-1/4 right-1/4 w-100 h-100 rounded-full bg-[#CA8A04]/5 blur-[100px]" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8 w-full pt-24 pb-12 lg:py-0">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-4 items-center lg:min-h-screen">

          {/* LEFT */}
          <div className="flex flex-col gap-7 lg:pr-8">
            <div ref={badgeRef}>
              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#22c55e]/25 bg-[#22c55e]/10 text-[#22c55e] text-xs font-medium tracking-wide">
                <span className="w-1.5 h-1.5 rounded-full bg-[#22c55e] animate-pulse" />
                LeCycleLyonnais · 68 ans d&apos;expertise à Lyon
              </span>
            </div>

            <h1
              ref={headingRef}
              className="font-heading text-5xl lg:text-6xl xl:text-[68px] font-bold text-white leading-[1.06] tracking-tight"
            >
              Votre vélo,{' '}
              <span
                className="text-transparent bg-clip-text"
                style={{ backgroundImage: 'linear-gradient(135deg, #22c55e, #4ade80, #22c55e)' }}
              >
                réparé
              </span>
              <br />
              chez vous.
            </h1>

            <p ref={subRef} className="text-white/55 text-lg leading-[1.75] max-w-[420px]">
              Intervention à domicile pour l&apos;entretien et la réparation de votre vélo classique
              ou électrique (VAE). Rapide, sans déplacement de votre part.
            </p>

            <div ref={ctasRef} className="flex flex-wrap gap-3">
              <a
                href="#contact"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#22c55e] text-black font-semibold text-sm transition-all duration-200 hover:bg-[#16a34a] hover:scale-105 active:scale-95 cursor-pointer"
                style={{ boxShadow: '0 8px 32px rgba(34,197,94,0.25)' }}
              >
                Prendre RDV
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </a>
              <a
                href="#services"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full border border-white/12 text-white/80 text-sm font-medium transition-all duration-200 hover:border-white/25 hover:bg-white/5 hover:text-white cursor-pointer"
              >
                Nos services
              </a>
            </div>

            <div ref={statsRef} className="flex flex-wrap gap-8 pt-6 border-t border-white/8">
              {STATS.map((stat) => (
                <div key={stat.label} className="stat-item flex flex-col gap-0.5">
                  <span className="text-2xl font-bold text-white font-heading">{stat.value}</span>
                  <span className="text-xs text-white/35">{stat.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* RIGHT — 3D */}
          <div ref={sceneRef} className="relative w-full" style={{ height: '520px' }}>
            <div className="absolute top-3 right-3 z-10 flex flex-col gap-1.5 pointer-events-none">
              {HOTSPOT_LABELS.map((label) => (
                <div key={label} className="flex items-center gap-2 px-2.5 py-1 rounded-full bg-black/60 border border-[#22c55e]/20 backdrop-blur-sm">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#22c55e]" />
                  <span className="text-[10px] text-[#22c55e]/80 font-medium">{label}</span>
                </div>
              ))}
            </div>
            <BikeScene />
          </div>
        </div>
      </div>

      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-2">
        <span className="text-white/25 text-[10px] tracking-[0.2em] uppercase">Défiler</span>
        <div className="w-px h-8 bg-gradient-to-b from-white/25 to-transparent" />
      </div>
    </section>
  )
}

