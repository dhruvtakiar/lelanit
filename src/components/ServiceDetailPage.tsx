import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowLeft, ArrowRight, ArrowUpRight, Check } from 'lucide-react'
import {
  getAdjacentServices,
  type ServiceDefinition,
  type ServiceSlug,
} from '../data/servicesData'
import type { ViewportTier } from '../hooks/useViewportAndMotion'
import { DarkSectionsParticlesCanvas } from './DarkSectionsParticlesCanvas'
import { ServiceVideoShowcase } from './ServiceVideoShowcase'

gsap.registerPlugin(ScrollTrigger)

interface ServiceDetailPageProps {
  service: ServiceDefinition
  tier: ViewportTier
  prefersReducedMotion: boolean
  onNavigateHomeServices: () => void
  onSelectService: (slug: ServiceSlug) => void
  onOpenEnquiry: (slug: ServiceSlug) => void
}

/**
 * Reusable dedicated service experience template shared across all 6 service routes.
 * Renders unique content, 3D-framed replaceable video, capabilities, workflow steps,
 * and service-aware integration into the central Work With Us enquiry experience.
 */
export function ServiceDetailPage({
  service,
  tier,
  prefersReducedMotion,
  onNavigateHomeServices,
  onSelectService,
  onOpenEnquiry,
}: ServiceDetailPageProps) {
  const pageRef = useRef<HTMLDivElement>(null)
  const heroVideoRef = useRef<HTMLDivElement>(null)
  const heroInfoRef = useRef<HTMLDivElement>(null)
  const detailsRef = useRef<HTMLDivElement>(null)
  const ctaSectionRef = useRef<HTMLElement>(null)

  const { prev, next } = getAdjacentServices(service.slug)

  useEffect(() => {
    const page = pageRef.current
    const videoCol = heroVideoRef.current
    const infoCol = heroInfoRef.current
    const details = detailsRef.current
    const ctaSection = ctaSectionRef.current
    if (!page || !videoCol || !infoCol || !details || !ctaSection) return

    if (prefersReducedMotion) {
      gsap.set([videoCol, infoCol, details, ctaSection], { opacity: 1, y: 0 })
      return
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        videoCol,
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.65, ease: 'power3.out' }
      )
      gsap.fromTo(
        infoCol,
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.65, delay: 0.08, ease: 'power3.out' }
      )

      gsap.fromTo(
        details,
        { opacity: 0, y: 24 },
        {
          opacity: 1,
          y: 0,
          duration: 0.65,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: details,
            start: 'top 82%',
            once: true,
          },
        }
      )

      gsap.fromTo(
        ctaSection,
        { opacity: 0, y: 22 },
        {
          opacity: 1,
          y: 0,
          duration: 0.65,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: ctaSection,
            start: 'top 85%',
            once: true,
          },
        }
      )
    }, page)

    return () => ctx.revert()
  }, [service.slug, prefersReducedMotion])

  const isViolet = service.accent === 'violet'

  return (
    <div
      ref={pageRef}
      className="relative min-h-dvh overflow-x-clip bg-[#07070a] text-white"
    >
      {/* Shared dark-universe white particle field (reduced on mobile, respects reduced-motion) */}
      <DarkSectionsParticlesCanvas
        tier={tier}
        prefersReducedMotion={prefersReducedMotion}
      />

      {/* Ambient Antigravity-inspired violet / pink / electric-blue studio lighting */}
      <div
        aria-hidden="true"
        className={[
          'pointer-events-none absolute inset-x-0 top-0 z-[1] h-[46rem]',
          isViolet
            ? 'bg-[radial-gradient(ellipse_55%_45%_at_22%_18%,rgba(124,58,237,0.22),transparent_70%),radial-gradient(ellipse_48%_40%_at_80%_22%,rgba(59,130,246,0.14),transparent_72%),radial-gradient(ellipse_42%_34%_at_52%_10%,rgba(244,114,182,0.09),transparent_72%)]'
            : 'bg-[radial-gradient(ellipse_55%_45%_at_22%_18%,rgba(37,99,235,0.2),transparent_70%),radial-gradient(ellipse_48%_40%_at_80%_22%,rgba(124,58,237,0.16),transparent_72%),radial-gradient(ellipse_42%_34%_at_52%_10%,rgba(244,114,182,0.09),transparent_72%)]',
        ].join(' ')}
      />

      {/* MAIN SERVICE PAGE CONTENT */}
      <div className="relative z-[2] mx-auto max-w-7xl px-5 pb-24 pt-28 sm:px-8 sm:pt-32 lg:px-10 lg:pb-32 lg:pt-36">
        {/* Top breadcrumb & service index */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 sm:mb-10">
          <a
            href="/services"
            onClick={(e) => {
              if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                e.preventDefault()
                onNavigateHomeServices()
              }
            }}
            className="glass-surface-dark inline-flex items-center gap-2 rounded-full px-4 py-2 text-[12.5px] font-medium text-zinc-200 transition-[background-color,border-color,color,transform] duration-200 hover:border-white/30 hover:bg-white/12 hover:text-white active:scale-[0.97]"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.9} aria-hidden="true" />
            <span>Back to Our Services</span>
          </a>

          <span className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.04] px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-zinc-300">
            <span
              aria-hidden="true"
              className={[
                'h-1.5 w-1.5 rounded-full',
                isViolet ? 'bg-violet-400' : 'bg-blue-400',
              ].join(' ')}
            />
            <span>Service {service.indexLabel} / 06</span>
          </span>
        </div>

        {/* SECTION 4: TWO-COLUMN HERO (LEFT: 3D VIDEO, RIGHT: SERVICE INFORMATION) */}
        <section
          aria-labelledby="service-page-heading"
          className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12"
        >
          {/* LEFT COLUMN — 3D Video Showcase */}
          <div ref={heroVideoRef} className="lg:col-span-6">
            <ServiceVideoShowcase
              service={service}
              tier={tier}
              prefersReducedMotion={prefersReducedMotion}
            />
          </div>

          {/* RIGHT COLUMN — Scannable Service Information */}
          <div ref={heroInfoRef} className="lg:col-span-6">
            <p
              className={[
                'text-[11px] font-semibold uppercase tracking-[0.2em]',
                isViolet ? 'text-violet-400' : 'text-blue-400',
              ].join(' ')}
            >
              {service.shortLabel}
            </p>

            <h1
              id="service-page-heading"
              className="font-display mt-3 text-[clamp(2.05rem,4.1vw,3.45rem)] font-bold leading-[1.01] tracking-[-0.035em] text-white"
            >
              {service.title}
            </h1>

            <p className="mt-4 text-[1.08rem] font-medium leading-[1.45] tracking-[-0.01em] text-zinc-100 sm:text-[1.18rem]">
              {service.tagline}
            </p>

            <p className="mt-3.5 text-[15px] leading-[1.65] text-zinc-400">
              {service.intro}
            </p>

            <div className="mt-6 grid grid-cols-1 gap-4 border-y border-white/[0.09] py-5 sm:grid-cols-2 sm:gap-6">
              <div>
                <h2 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-zinc-400">
                  {service.whatWeDoTitle}
                </h2>
                <p className="mt-1.5 text-[13.5px] leading-[1.6] text-zinc-300">
                  {service.whatWeDo}
                </p>
              </div>
              <div>
                <h2 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-zinc-400">
                  {service.howWeExecuteTitle}
                </h2>
                <p className="mt-1.5 text-[13.5px] leading-[1.6] text-zinc-300">
                  {service.howWeExecute}
                </p>
              </div>
            </div>

            {/* Key Capabilities */}
            <div className="mt-5">
              <p className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-zinc-500">
                Capabilities &amp; Focus
              </p>
              <ul className="mt-2.5 flex flex-wrap gap-2">
                {service.capabilities.map((cap) => (
                  <li
                    key={cap}
                    className="rounded-full border border-white/12 bg-white/[0.04] px-3 py-1 text-[12px] font-medium text-zinc-200"
                  >
                    {cap}
                  </li>
                ))}
              </ul>
            </div>

            {/* Direct Hero CTA */}
            <div className="mt-7 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onOpenEnquiry(service.slug)}
                className="group inline-flex items-center gap-2.5 rounded-full bg-white px-7 py-3.5 text-[12.5px] font-semibold uppercase tracking-[0.12em] text-neutral-950 shadow-[0_14px_34px_-12px_rgba(255,255,255,0.38)] transition-[background-color,color,box-shadow,transform] duration-250 ease-out hover:-translate-y-0.5 hover:bg-violet-400 hover:text-white hover:shadow-[0_18px_40px_-12px_rgba(124,58,237,0.55)] active:scale-[0.98]"
              >
                <span>Enquire About This Service</span>
                <ArrowUpRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  strokeWidth={2}
                  aria-hidden="true"
                />
              </button>
            </div>
          </div>
        </section>

        {/* SECTION 6: SECONDARY DETAILED SERVICE BREAKDOWN */}
        <div ref={detailsRef} className="mt-24 space-y-16 sm:mt-28 sm:space-y-20 lg:mt-32">
          {/* What We Offer Cards */}
          <section aria-labelledby="offerings-heading">
            <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-zinc-500">
                  Service Breakdown
                </p>
                <h2
                  id="offerings-heading"
                  className="font-display mt-2 text-[clamp(1.75rem,3.4vw,2.7rem)] font-bold leading-[1.04] tracking-[-0.03em] text-white"
                >
                  {service.offeringsHeading}
                </h2>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-3 lg:gap-6">
              {service.offerings.map((offering) => (
                <article
                  key={offering.title}
                  className="group relative flex h-full flex-col justify-between rounded-[22px] border border-white/[0.09] bg-[#0e0e14]/90 p-6 transition-[transform,border-color,background-color,box-shadow] duration-300 ease-out hover:-translate-y-1 hover:border-violet-400/50 hover:bg-[#131220] hover:shadow-[0_24px_56px_-18px_rgba(124,58,237,0.42)] sm:p-7"
                >
                  <div>
                    <h3 className="font-display text-[1.15rem] font-semibold leading-[1.25] tracking-[-0.02em] text-white">
                      {offering.title}
                    </h3>
                    <p className="mt-2.5 text-[14px] leading-[1.6] text-zinc-400">
                      {offering.summary}
                    </p>
                  </div>

                  <ul className="mt-6 space-y-2 border-t border-white/[0.08] pt-4">
                    {offering.highlights.map((item) => (
                      <li
                        key={item}
                        className="flex items-center gap-2 text-[13px] text-zinc-300"
                      >
                        <Check
                          className={[
                            'h-3.5 w-3.5 shrink-0',
                            isViolet ? 'text-violet-400' : 'text-blue-400',
                          ].join(' ')}
                          strokeWidth={2.2}
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </section>

          {/* How We Bring An Idea To Execution + Floating Deliverables Panel */}
          <section
            aria-labelledby="process-heading"
            className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10"
          >
            <div className="lg:col-span-7">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-zinc-500">
                Execution Workflow
              </p>
              <h2
                id="process-heading"
                className="font-display mt-2 text-[clamp(1.65rem,3vw,2.45rem)] font-bold leading-[1.06] tracking-[-0.03em] text-white"
              >
                {service.processHeading}
              </h2>

              <div className="mt-7 space-y-4">
                {service.processSteps.map((step) => (
                  <div
                    key={step.step}
                    className="flex items-start gap-4 rounded-2xl border border-white/[0.08] bg-white/[0.025] p-5 transition-colors duration-200 hover:border-white/15 hover:bg-white/[0.045]"
                  >
                    <span
                      className={[
                        'font-display inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border text-[13px] font-bold',
                        isViolet
                          ? 'border-violet-400/35 bg-violet-500/15 text-violet-300'
                          : 'border-blue-400/35 bg-blue-500/15 text-blue-300',
                      ].join(' ')}
                    >
                      {step.step}
                    </span>
                    <div>
                      <h3 className="font-display text-[1.02rem] font-semibold tracking-[-0.015em] text-white">
                        {step.title}
                      </h3>
                      <p className="mt-1 text-[14px] leading-[1.6] text-zinc-400">
                        {step.detail}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Translucent Floating Deliverables Glass Panel */}
            <div className="lg:col-span-5 lg:pt-10">
              <div className="glass-surface-dark rounded-[26px] p-6 sm:p-8">
                <p
                  className={[
                    'text-[11px] font-semibold uppercase tracking-[0.2em]',
                    isViolet ? 'text-violet-300' : 'text-blue-300',
                  ].join(' ')}
                >
                  Scope &amp; Deliverables
                </p>
                <h3 className="font-display mt-2.5 text-[1.35rem] font-semibold leading-[1.2] tracking-[-0.02em] text-white">
                  {service.scopeHeading}
                </h3>
                <p className="mt-3 text-[14px] leading-[1.65] text-zinc-300/90">
                  {service.scopeNote}
                </p>

                <ul className="mt-6 space-y-3 border-t border-white/10 pt-5">
                  {service.deliverables.map((deliverable) => (
                    <li
                      key={deliverable}
                      className="flex items-start gap-2.5 text-[13.5px] leading-[1.5] text-zinc-200"
                    >
                      <span
                        aria-hidden="true"
                        className={[
                          'mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full',
                          isViolet ? 'bg-violet-400' : 'bg-blue-400',
                        ].join(' ')}
                      />
                      <span>{deliverable}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        </div>

        {/* SECTION 7: PRIMARY CALL TO ACTION */}
        <section
          ref={ctaSectionRef}
          aria-labelledby="service-cta-heading"
          className="relative mt-24 overflow-hidden rounded-[30px] border border-white/12 bg-[#0e0d16]/90 px-6 py-14 text-center shadow-[0_36px_90px_-28px_rgba(0,0,0,0.85),0_0_70px_-26px_rgba(124,58,237,0.3)] sm:mt-28 sm:px-10 sm:py-16 lg:mt-32 lg:py-20"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_65%_at_50%_0%,rgba(124,58,237,0.2),transparent_70%),radial-gradient(ellipse_45%_55%_at_80%_100%,rgba(37,99,235,0.14),transparent_70%)]"
          />

          <div className="relative z-10 mx-auto max-w-2xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-violet-300">
              Work With LELANIT
            </p>
            <h2
              id="service-cta-heading"
              className="font-display mt-3 text-[clamp(1.9rem,4.2vw,3.15rem)] font-bold leading-[1.02] tracking-[-0.035em] text-white"
            >
              INTERESTED IN WORKING WITH US?
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-[15px] leading-[1.65] text-zinc-300 sm:text-[16px]">
              Have an idea in mind? Tell us what you&apos;re planning, and let&apos;s explore how
              LELANIT can bring it to life.
            </p>

            <div className="mt-8 flex justify-center">
              <button
                type="button"
                onClick={() => onOpenEnquiry(service.slug)}
                className="group inline-flex items-center gap-3 rounded-full border border-white/20 bg-neutral-950 px-8 py-4 text-[13px] font-semibold uppercase tracking-[0.13em] text-white shadow-[0_18px_42px_-12px_rgba(0,0,0,0.85),0_0_32px_-10px_rgba(124,58,237,0.45)] transition-[background-color,border-color,box-shadow,transform] duration-250 ease-out hover:-translate-y-0.5 hover:border-violet-400/65 hover:bg-[#1a162b] hover:shadow-[0_22px_50px_-12px_rgba(124,58,237,0.62)] active:scale-[0.98]"
              >
                <span>LET&apos;S DISCUSS YOUR PROJECT</span>
                <ArrowUpRight
                  className="h-4 w-4 text-violet-300 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white"
                  strokeWidth={2}
                  aria-hidden="true"
                />
              </button>
            </div>
          </div>
        </section>

        {/* Bottom Adjacent Service Switcher */}
        <nav
          aria-label="Explore other services"
          className="mt-14 grid grid-cols-1 gap-4 border-t border-white/[0.08] pt-8 sm:grid-cols-2"
        >
          <a
            href={prev.route}
            onClick={(e) => {
              e.preventDefault()
              onSelectService(prev.slug)
            }}
            className="group flex items-center justify-between rounded-2xl border border-white/[0.08] bg-white/[0.02] px-5 py-4 transition-[border-color,background-color] duration-200 hover:border-white/20 hover:bg-white/[0.05]"
          >
            <div>
              <span className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-zinc-500">
                Previous Service
              </span>
              <p className="font-display mt-1 text-[1rem] font-semibold text-zinc-200 group-hover:text-white">
                {prev.title}
              </p>
            </div>
            <ArrowLeft
              className="h-4 w-4 shrink-0 text-zinc-400 transition-transform duration-200 group-hover:-translate-x-1 group-hover:text-white"
              aria-hidden="true"
            />
          </a>

          <a
            href={next.route}
            onClick={(e) => {
              e.preventDefault()
              onSelectService(next.slug)
            }}
            className="group flex items-center justify-between rounded-2xl border border-white/[0.08] bg-white/[0.02] px-5 py-4 text-right transition-[border-color,background-color] duration-200 hover:border-white/20 hover:bg-white/[0.05]"
          >
            <ArrowRight
              className="h-4 w-4 shrink-0 text-zinc-400 transition-transform duration-200 group-hover:translate-x-1 group-hover:text-white"
              aria-hidden="true"
            />
            <div>
              <span className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-zinc-500">
                Next Service
              </span>
              <p className="font-display mt-1 text-[1rem] font-semibold text-zinc-200 group-hover:text-white">
                {next.title}
              </p>
            </div>
          </a>
        </nav>
      </div>
    </div>
  )
}
