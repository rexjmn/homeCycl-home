'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { gsap } from 'gsap'
import { useScrolled } from '@/lib/hooks/useScrolled'
import { NAV_ITEMS } from '@/lib/constants/navigation'

export default function Navbar() {
  const scrolled = useScrolled(50)
  const [menuOpen, setMenuOpen] = useState(false)
  const navRef = useRef<HTMLElement>(null)
  const logoRef = useRef<HTMLDivElement>(null)
  const linksRef = useRef<HTMLUListElement>(null)
  const ctaRef = useRef<HTMLAnchorElement>(null)
  const mobileMenuRef = useRef<HTMLDivElement>(null)

  // GSAP entrance animation on mount
  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })

      tl.fromTo(
        logoRef.current,
        { opacity: 0, y: -20 },
        { opacity: 1, y: 0, duration: 0.6 }
      )
        .fromTo(
          linksRef.current?.querySelectorAll('li') ?? [],
          { opacity: 0, y: -16 },
          { opacity: 1, y: 0, duration: 0.5, stagger: 0.08 },
          '-=0.3'
        )
        .fromTo(
          ctaRef.current,
          { opacity: 0, y: -16, scale: 0.95 },
          { opacity: 1, y: 0, scale: 1, duration: 0.5 },
          '-=0.2'
        )
    }, navRef)

    return () => ctx.revert()
  }, [])

  // Animate mobile menu open/close
  useEffect(() => {
    if (!mobileMenuRef.current) return
    if (menuOpen) {
      gsap.fromTo(
        mobileMenuRef.current,
        { opacity: 0, y: -12, display: 'block' },
        { opacity: 1, y: 0, duration: 0.35, ease: 'power2.out', display: 'block' }
      )
      gsap.fromTo(
        mobileMenuRef.current.querySelectorAll('a'),
        { opacity: 0, x: -12 },
        { opacity: 1, x: 0, stagger: 0.07, duration: 0.3, ease: 'power2.out' }
      )
    } else {
      gsap.to(mobileMenuRef.current, {
        opacity: 0,
        y: -8,
        duration: 0.25,
        ease: 'power2.in',
        onComplete: () => {
          if (mobileMenuRef.current) mobileMenuRef.current.style.display = 'none'
        },
      })
    }
  }, [menuOpen])

  return (
    <nav
      ref={navRef}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled
          ? 'bg-[#0a0a0a]/90 backdrop-blur-xl border-b border-white/5 shadow-2xl shadow-black/40'
          : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 lg:h-20">
          {/* Logo */}
          <div ref={logoRef}>
            <Link href="/" className="flex items-center gap-2.5 group cursor-pointer">
              <BicycleIcon className="w-7 h-7 text-[#22c55e] transition-transform duration-300 group-hover:rotate-6" />
              <span className="font-heading text-white font-semibold text-lg tracking-tight">
                HomeCycl<span className="text-[#22c55e]">'</span>Home
              </span>
            </Link>
          </div>

          {/* Desktop nav links */}
          <ul
            ref={linksRef}
            className="hidden md:flex items-center gap-1"
          >
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="px-4 py-2 text-sm text-white/70 hover:text-white rounded-lg transition-colors duration-200 hover:bg-white/5 cursor-pointer"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>

          {/* CTA + hamburger */}
          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="hidden md:inline-flex items-center px-4 py-2.5 text-sm font-medium text-white/80 hover:text-white rounded-lg transition-colors duration-200 hover:bg-white/5 cursor-pointer"
            >
              Se connecter
            </Link>
            <Link
              ref={ctaRef}
              href="/reserver"
              className="hidden md:inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#22c55e] text-black text-sm font-semibold transition-all duration-200 hover:bg-[#16a34a] hover:scale-105 active:scale-95 cursor-pointer shadow-lg shadow-[#22c55e]/20"
            >
              Prendre RDV
              <ArrowRightIcon className="w-4 h-4" />
            </Link>

            {/* Hamburger */}
            <button
              onClick={() => setMenuOpen((v) => !v)}
              className="md:hidden flex flex-col gap-1.5 p-2 cursor-pointer"
              aria-label="Menu"
              aria-expanded={menuOpen}
            >
              <span
                className={`block w-6 h-0.5 bg-white transition-all duration-300 ${
                  menuOpen ? 'rotate-45 translate-y-2' : ''
                }`}
              />
              <span
                className={`block w-6 h-0.5 bg-white transition-all duration-300 ${
                  menuOpen ? 'opacity-0' : ''
                }`}
              />
              <span
                className={`block w-6 h-0.5 bg-white transition-all duration-300 ${
                  menuOpen ? '-rotate-45 -translate-y-2' : ''
                }`}
              />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      <div
        ref={mobileMenuRef}
        className="md:hidden bg-[#0a0a0a]/95 backdrop-blur-xl border-t border-white/5"
        style={{ display: 'none' }}
      >
        <div className="max-w-7xl mx-auto px-6 py-4 flex flex-col gap-1">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMenuOpen(false)}
              className="px-4 py-3 text-white/80 hover:text-white hover:bg-white/5 rounded-lg transition-colors duration-200 cursor-pointer"
            >
              {item.label}
            </Link>
          ))}
          <Link
            href="/login"
            onClick={() => setMenuOpen(false)}
            className="mt-3 flex items-center justify-center px-5 py-3 rounded-full border border-white/15 text-white font-medium transition-colors duration-200 hover:bg-white/5 cursor-pointer"
          >
            Se connecter
          </Link>
          <Link
            href="/reserver"
            onClick={() => setMenuOpen(false)}
            className="mt-2 flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#22c55e] text-black font-semibold transition-all duration-200 hover:bg-[#16a34a] cursor-pointer"
          >
            Prendre RDV
            <ArrowRightIcon className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </nav>
  )
}

function BicycleIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <circle cx="6" cy="15" r="4" />
      <circle cx="18" cy="15" r="4" />
      <path d="M6 15l4-7h4l2 4" />
      <path d="M10 8l2 7" />
      <path d="M14 5h3" />
    </svg>
  )
}

function ArrowRightIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12h14M12 5l7 7-7 7" />
    </svg>
  )
}
