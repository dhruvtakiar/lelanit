import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowLeft } from 'lucide-react'
import { COMPANY_MOMENTS, type CompanyMoment } from '../data/companyMoments'
import { useViewportAndMotion } from '../hooks/useViewportAndMotion'

gsap.registerPlugin(ScrollTrigger)

interface MomentCardProps {
  moment: CompanyMoment
  tiltDirection: -1 | 1
  isSelected: boolean
  anySelected: boolean
  onToggleSelect: (id: string) => void
  onClearSelect: () => void
}

function MomentCard({
  moment,
  tiltDirection,
  isSelected,
  anySelected,
  onToggleSelect,
  onClearSelect,
}: MomentCardProps) {
  const restingTilt = tiltDirection === 1 ? 'lg:[transform:rotateY(-4deg)]' : 'lg:[transform:rotateY(4deg)]'

  return (
    <article
      tabIndex={0}
      aria-label={`${moment.title}: ${moment.description}`}
      onClick={(e) => {
        // Support tap-to-reveal on touchscreens while leaving hover clean on desktop
        if (window.matchMedia('(hover: none)').matches) {
          e.stopPropagation()
          onToggleSelect(moment.id)
        }
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onToggleSelect(moment.id)
        } else if (e.key === 'Escape') {
          onClearSelect()
        }
      }}
      className={[
        'group/card relative h-[210px] w-[280px] shrink-0 cursor-pointer overflow-hidden rounded-2xl border bg-[#0e0e14] transition-[transform,opacity,border-color,box-shadow] duration-300 ease-out sm:h-[245px] sm:w-[330px] lg:h-[265px] lg:w-[356px]',
        restingTilt,
        'hover:z-20 hover:[transform:scale(1.05)_rotateY(0deg)] hover:border-violet-400/65 hover:shadow-[0_24px_56px_-18px_rgba(124,58,237,0.45)]',
        'focus-visible:z-20 focus-visible:[transform:scale(1.05)_rotateY(0deg)] focus-visible:border-violet-400/75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white',
        'group-hover/track:[&:not(:hover)]:opacity-50 group-focus-within/track:[&:not(:focus-within)]:opacity-50',
        isSelected
          ? 'z-20 [transform:scale(1.05)_rotateY(0deg)] border-violet-400/70 shadow-[0_24px_56px_-18px_rgba(124,58,237,0.48)] !opacity-100'
          : anySelected
            ? 'border-white/10 opacity-45'
            : 'border-white/10',
      ].join(' ')}
    >
      <img
        src={moment.image}
        alt={moment.alt}
        width={1200}
        height={900}
        loading="lazy"
        decoding="async"
        className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover/card:scale-105"
      />

      {/* Ambient gradient scrim + smooth info overlay */}
      <div
        className={[
          'pointer-events-none absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-[#07070a]/95 via-[#07070a]/45 to-transparent p-5 transition-opacity duration-300 ease-out',
          isSelected
            ? 'opacity-100'
            : 'opacity-0 group-hover/card:opacity-100 group-focus-visible/card:opacity-100',
        ].join(' ')}
      >
        <h3
          className={[
            'font-display text-[1.02rem] font-semibold tracking-[-0.015em] text-white transition-transform duration-300 ease-out',
            isSelected
              ? 'translate-y-0'
              : 'translate-y-2 group-hover/card:translate-y-0 group-focus-visible/card:translate-y-0',
          ].join(' ')}
        >
          {moment.title}
        </h3>
        <p
          className={[
            'mt-1 text-[12.5px] leading-[1.45] text-zinc-300 transition-transform duration-300 ease-out',
            isSelected
              ? 'translate-y-0'
              : 'translate-y-2 group-hover/card:translate-y-0 group-focus-visible/card:translate-y-0',
          ].join(' ')}
        >
          {moment.description}
        </p>
      </div>
    </article>
  )
}

interface AboutUsSectionProps {
  standalone?: boolean
  onBackHome?: () => void
}

export function AboutUsSection({
  standalone = false,
  onBackHome,
}: AboutUsSectionProps = {}) {
  const { prefersReducedMotion } = useViewportAndMotion()
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const sectionRef = useRef<HTMLElement>(null)
  const headerRef = useRef<HTMLDivElement>(null)
  const columnsRef = useRef<HTMLDivElement>(null)
  const marqueeWrapRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const section = sectionRef.current
    const header = headerRef.current
    const columns = columnsRef.current
    const marqueeWrap = marqueeWrapRef.current
    if (!section || !header || !columns || !marqueeWrap) return

    if (prefersReducedMotion) {
      gsap.set([header, columns, marqueeWrap], { opacity: 1, y: 0 })
      return
    }

    const ctx = gsap.context(() => {
      gsap.set([header, columns, marqueeWrap], { opacity: 0, y: 22 })

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top 76%',
          once: true,
        },
      })

      tl.to(header, { opacity: 1, y: 0, duration: 0.65, ease: 'power3.out' })
        .to(
          columns,
          { opacity: 1, y: 0, duration: 0.65, ease: 'power3.out' },
          '-=0.35'
        )
        .to(
          marqueeWrap,
          { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' },
          '-=0.35'
        )
    }, section)

    return () => ctx.revert()
  }, [prefersReducedMotion])

  const handleToggleSelect = (id: string) => {
    setSelectedId((prev) => (prev === id ? null : id))
  }

  return (
    <section
      ref={sectionRef}
      id="about"
      aria-labelledby="about-us-heading"
      onClick={() => {
        if (selectedId) setSelectedId(null)
      }}
      className="relative z-[2] scroll-mt-4 overflow-hidden bg-transparent text-white"
    >
      {!standalone && (
        <div
          aria-hidden="true"
          className="mx-auto h-px max-w-7xl bg-gradient-to-r from-transparent via-white/[0.08] to-transparent"
        />
      )}
      <div
        aria-hidden="true"
        className="about-ambient-glow pointer-events-none absolute inset-0"
      />

      {/* Heading, Exact Quote & Two-Column Company Introduction */}
      <div
        className={[
          'relative z-10 mx-auto max-w-7xl px-5 sm:px-8 lg:px-10',
          standalone ? 'pt-28 sm:pt-32 lg:pt-36' : 'pt-24 sm:pt-28 lg:pt-36',
        ].join(' ')}
      >
        {standalone && onBackHome && (
          <div className="mb-8">
            <a
              href="/"
              onClick={(e) => {
                if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                  e.preventDefault()
                  onBackHome()
                }
              }}
              className="glass-surface-dark inline-flex items-center gap-2 rounded-full px-4 py-2 text-[12.5px] font-medium text-zinc-200 transition-[background-color,border-color,color,transform] duration-200 hover:border-white/30 hover:bg-white/12 hover:text-white active:scale-[0.97]"
            >
              <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.9} aria-hidden="true" />
              <span>Back to Home</span>
            </a>
          </div>
        )}

        <div ref={headerRef} className="max-w-4xl">
          <h2
            id="about-us-heading"
            className="font-display text-[clamp(2.45rem,5.4vw,4.6rem)] font-bold leading-[0.96] tracking-[-0.038em] text-white"
          >
            ABOUT US
          </h2>

          <p className="mt-6 border-l-2 border-violet-500/75 pl-5 text-[clamp(1.2rem,2.3vw,1.78rem)] font-normal leading-[1.38] tracking-[-0.02em] text-zinc-200 sm:mt-7">
            Some moments at the best of times need only a single word or a look.
          </p>
        </div>

        {/* Two balanced columns separated by a thin vertical divider on tablet/desktop */}
        <div
          ref={columnsRef}
          className="mt-12 grid grid-cols-1 gap-8 md:mt-14 md:grid-cols-[1fr_1px_1fr] md:items-stretch md:gap-10 lg:mt-16 lg:gap-14"
        >
          <div className="space-y-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-violet-400">
              CREATIVE PERSPECTIVE
            </p>
            <p className="text-[15px] leading-[1.7] text-zinc-300 sm:text-[15.5px]">
              LELANIT is a creative agency built around clarity, craft, and
              modern visual storytelling. We partner with brands and creators
              to shape early concepts into distinctive experiences across
              physical and digital spaces.
            </p>
            <p className="text-[14.5px] leading-[1.7] text-zinc-400 sm:text-[15px]">
              Every collaboration begins with listening closely to what needs
              to be said, then stripping away excess until the idea speaks with
              precision and intent.
            </p>
          </div>

          {/* Thin divider line */}
          <div
            aria-hidden="true"
            className="h-px w-full bg-white/[0.1] md:h-auto md:min-h-[150px] md:w-px md:bg-gradient-to-b md:from-white/20 md:via-white/10 md:to-transparent"
          />

          <div className="space-y-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-blue-400">
              CAPABILITIES &amp; COLLABORATION
            </p>
            <p className="text-[15px] leading-[1.7] text-zinc-300 sm:text-[15.5px]">
              By bringing live event management, concert production, brand
              activations, marketing, graphic design, video production, and web
              development under one studio, our work stays cohesive from start
              to finish.
            </p>
            <p className="text-[14.5px] leading-[1.7] text-zinc-400 sm:text-[15px]">
              Rather than treating creative disciplines in isolation, we align
              strategy, design, and production to deliver meaningful experiences
              built to last.
            </p>
          </div>
        </div>
      </div>

      {/* Company Moments — Left-to-Right 3D Image Marquee */}
      <div ref={marqueeWrapRef} className="relative z-10 pb-20 pt-14 sm:pb-24 sm:pt-16 lg:pb-28 lg:pt-20">
        <div className="mx-auto mb-5 flex max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-10">
          <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-zinc-500">
            CREATIVE MOMENTS (DEMO GALLERY)
          </span>
          <span className="text-[11.5px] text-zinc-500">
            Hover or tap a moment to explore
          </span>
        </div>

        {prefersReducedMotion ? (
          /* Reduced-motion accessible horizontal snap gallery */
          <div
            role="region"
            aria-label="Company moments gallery"
            tabIndex={0}
            className="mx-auto flex max-w-7xl snap-x snap-mandatory gap-5 overflow-x-auto px-5 py-6 sm:px-8 lg:px-10"
          >
            {COMPANY_MOMENTS.map((moment, idx) => (
              <div key={moment.id} className="snap-start">
                <MomentCard
                  moment={moment}
                  tiltDirection={idx % 2 === 0 ? 1 : -1}
                  isSelected={selectedId === moment.id}
                  anySelected={selectedId !== null}
                  onToggleSelect={handleToggleSelect}
                  onClearSelect={() => setSelectedId(null)}
                />
              </div>
            ))}
          </div>
        ) : (
          <div
            className="marquee-viewport group/track relative overflow-x-clip py-8"
            data-paused={selectedId ? 'true' : 'false'}
          >
            {/* Soft left & right edge fade masks */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 z-30 w-12 bg-gradient-to-r from-[#07070a] to-transparent sm:w-24 lg:w-36"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 z-30 w-12 bg-gradient-to-l from-[#07070a] to-transparent sm:w-24 lg:w-36"
            />

            <div className="marquee-track-ltr flex w-max items-center">
              {/* Primary track */}
              <div className="flex shrink-0 items-center gap-5 pr-5 sm:gap-6 sm:pr-6">
                {COMPANY_MOMENTS.map((moment, idx) => (
                  <MomentCard
                    key={`a-${moment.id}`}
                    moment={moment}
                    tiltDirection={idx % 2 === 0 ? 1 : -1}
                    isSelected={selectedId === moment.id}
                    anySelected={selectedId !== null}
                    onToggleSelect={handleToggleSelect}
                    onClearSelect={() => setSelectedId(null)}
                  />
                ))}
              </div>

              {/* Seamless duplicate track for continuous left-to-right loop */}
              <div
                aria-hidden="true"
                className="flex shrink-0 items-center gap-5 pr-5 sm:gap-6 sm:pr-6"
              >
                {COMPANY_MOMENTS.map((moment, idx) => (
                  <MomentCard
                    key={`b-${moment.id}`}
                    moment={moment}
                    tiltDirection={idx % 2 === 0 ? 1 : -1}
                    isSelected={selectedId === moment.id}
                    anySelected={selectedId !== null}
                    onToggleSelect={handleToggleSelect}
                    onClearSelect={() => setSelectedId(null)}
                  />
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
