import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ArrowUpRight } from 'lucide-react'
import { useViewportAndMotion } from '../hooks/useViewportAndMotion'
import { ParticleCubeCanvas } from './ParticleCubeCanvas'

const HEADLINE_TEXT = 'IDEAS INTO IMPACT.'

export function HeroSection() {
  const { tier, prefersReducedMotion } = useViewportAndMotion()
  const [typedCount, setTypedCount] = useState(0)
  const [typingDone, setTypingDone] = useState(false)
  const [hideCaret, setHideCaret] = useState(false)

  const descriptionRef = useRef<HTMLParagraphElement>(null)
  const ctaWrapRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (prefersReducedMotion) {
      gsap.set([descriptionRef.current, ctaWrapRef.current], {
        opacity: 1,
        y: 0,
      })
      return
    }

    const state = { chars: 0 }
    const ctx = gsap.context(() => {
      const tl = gsap.timeline()

      // Smooth progressive typing reveal for the hero headline
      tl.to(state, {
        chars: HEADLINE_TEXT.length,
        duration: 1.35,
        delay: 0.12,
        ease: 'none',
        onUpdate: () => {
          const next = Math.round(state.chars)
          setTypedCount((prev) => (prev === next ? prev : next))
        },
        onComplete: () => {
          setTypedCount(HEADLINE_TEXT.length)
          setTypingDone(true)
        },
      })

      // Subtle, polished entrance for description and CTA
      tl.fromTo(
        descriptionRef.current,
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.65, ease: 'power3.out' },
        '-=0.45'
      )

      tl.fromTo(
        ctaWrapRef.current,
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 0.55, ease: 'power3.out' },
        '-=0.42'
      )

      // Retire the typing caret cleanly once the reveal settles
      tl.call(() => setHideCaret(true), undefined, '+=0.85')
    })

    return () => ctx.revert()
  }, [prefersReducedMotion])

  const effectiveTypedCount = prefersReducedMotion ? HEADLINE_TEXT.length : typedCount
  const effectiveTypingDone = prefersReducedMotion || typingDone
  const showCaret = !prefersReducedMotion && !hideCaret
  const visibleHeadline = HEADLINE_TEXT.slice(0, effectiveTypedCount)

  return (
    <section
      id="top"
      aria-label="LELANIT Hero"
      className="hero-antigravity-gradient relative flex min-h-dvh w-full items-end overflow-hidden lg:items-center"
    >
      {/* Layered Antigravity-inspired pink & blue ambient radial canvas, subtle fine grid, and static grain */}
      <div
        aria-hidden="true"
        className="hero-ambient-glow pointer-events-none absolute -inset-6 z-0"
      />
      <div
        aria-hidden="true"
        className="hero-fine-grid pointer-events-none absolute inset-0 z-0"
      />
      <div
        aria-hidden="true"
        className="hero-noise-grain pointer-events-none absolute inset-0 z-0"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-28 bg-gradient-to-b from-transparent to-[#fafafc]"
      />

      {/* Full-viewport interactive 3D particle cube */}
      <ParticleCubeCanvas
        tier={tier}
        prefersReducedMotion={prefersReducedMotion}
      />

      {/* Foreground editorial hero content */}
      <div className="pointer-events-none relative z-10 mx-auto w-full max-w-7xl px-5 pb-12 pt-28 sm:px-8 sm:pb-16 lg:px-10 lg:py-32">
        <div className="hero-legibility-veil pointer-events-auto relative max-w-[38rem] rounded-3xl py-3 pr-2 lg:max-w-[40rem]">
          <h1
            aria-label={HEADLINE_TEXT}
            className="font-display grid text-[clamp(2.7rem,6.9vw,6.15rem)] font-bold leading-[0.94] tracking-[-0.04em] text-neutral-950"
          >
            {/* Invisible layout anchor prevents any vertical or horizontal shift during typing */}
            <span
              aria-hidden="true"
              className="invisible col-start-1 row-start-1 select-none"
            >
              {HEADLINE_TEXT}
            </span>

            {/* Progressive typing reveal with zero-width caret wrapper so it never causes line wrapping */}
            <span aria-hidden="true" className="col-start-1 row-start-1">
              {visibleHeadline}
              {showCaret && (
                <span className="relative inline-block w-0 align-baseline">
                  <span
                    className={[
                      'typing-caret absolute bottom-[0.08em] left-1.5 inline-block h-[0.76em] w-[3.5px] rounded-full bg-blue-600',
                      effectiveTypingDone ? 'typing-caret--active' : '',
                    ].join(' ')}
                  />
                </span>
              )}
            </span>
          </h1>

          <p
            ref={descriptionRef}
            className="mt-6 max-w-[34.5rem] text-[15px] leading-[1.6] font-normal tracking-[-0.01em] text-neutral-600 sm:mt-7 sm:text-[16px]"
          >
            Event management, concert production, and brand activations—united
            with marketing, graphic design, video production, and web
            development.
          </p>

          <div ref={ctaWrapRef} className="mt-8 flex items-center sm:mt-9">
            <button
              type="button"
              data-cta="get-started"
              className="group relative inline-flex items-center gap-2.5 rounded-full bg-neutral-950 px-7 py-3.5 text-[12.5px] font-semibold uppercase tracking-[0.11em] text-white shadow-[0_12px_28px_-10px_rgba(10,10,10,0.42)] transition-[background-color,box-shadow,transform] duration-250 ease-out hover:bg-neutral-800 hover:shadow-[0_16px_34px_-10px_rgba(37,99,235,0.34)] active:scale-[0.97] sm:px-8 sm:py-4 sm:text-[13px]"
            >
              <span>GET STARTED</span>
              <ArrowUpRight
                className="h-4 w-4 text-white/85 transition-transform duration-250 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white"
                strokeWidth={2}
                aria-hidden="true"
              />
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
