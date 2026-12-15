import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowLeft, ChevronDown } from 'lucide-react'
import { useViewportAndMotion } from '../hooks/useViewportAndMotion'
import { LelanitLogo } from './LelanitLogo'

gsap.registerPlugin(ScrollTrigger)

interface ValueBlock {
  title: string
  body: string
}

const VALUE_BLOCKS: ValueBlock[] = [
  {
    title: 'One creative partner, multiple capabilities',
    body: 'From event management and brand activations to marketing, graphic design, video production and website development, bring different creative requirements together under one roof.',
  },
  {
    title: 'Ideas backed by execution',
    body: 'We focus on transforming concepts into well-planned, thoughtfully executed creative experiences and digital solutions.',
  },
  {
    title: 'A collaborative approach',
    body: 'Every project begins with understanding your requirements, goals and vision. The process feels collaborative rather than transactional.',
  },
  {
    title: 'Creative thinking with purpose',
    body: 'We combine creativity, strategy and execution to produce work that serves a clear objective.',
  },
]

interface EnquiryFieldPreview {
  label: string
  placeholder: string
  hasSelector?: boolean
}

const ENQUIRY_FIELDS: EnquiryFieldPreview[] = [
  {
    label: 'NAME',
    placeholder: 'Your name or organisation',
  },
  {
    label: 'CONTACT NUMBER',
    placeholder: 'Your phone or WhatsApp number',
  },
  {
    label: 'TYPE OF SERVICE',
    placeholder: 'Select a creative service',
    hasSelector: true,
  },
]

interface WorkWithUsSectionProps {
  standalone?: boolean
  logoTransferProgress: number
  onOpenEnquiry?: () => void
  onBackHome?: () => void
}

export function WorkWithUsSection({
  standalone = false,
  logoTransferProgress,
  onOpenEnquiry,
  onBackHome,
}: WorkWithUsSectionProps) {
  const { tier, prefersReducedMotion } = useViewportAndMotion()

  const sectionRef = useRef<HTMLElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const leadRef = useRef<HTMLParagraphElement>(null)
  const blocksRef = useRef<Array<HTMLDivElement | null>>([])
  const inviteRef = useRef<HTMLParagraphElement>(null)
  const dashboardOuterRef = useRef<HTMLDivElement>(null)
  const dashboardTiltRef = useRef<HTMLDivElement>(null)
  const fieldsRef = useRef<Array<HTMLDivElement | null>>([])
  const ctaWrapRef = useRef<HTMLDivElement>(null)

  // Coordinated scroll-triggered reveal sequence
  useEffect(() => {
    const section = sectionRef.current
    const heading = headingRef.current
    const lead = leadRef.current
    const blocks = blocksRef.current.filter((el): el is HTMLDivElement => el !== null)
    const invite = inviteRef.current
    const dashboard = dashboardOuterRef.current
    const fields = fieldsRef.current.filter((el): el is HTMLDivElement => el !== null)
    const ctaWrap = ctaWrapRef.current

    if (!section || !heading || !lead || !dashboard || !ctaWrap) return

    if (prefersReducedMotion) {
      gsap.set([heading, lead, ...blocks, invite, dashboard, ...fields, ctaWrap], {
        opacity: 1,
        y: 0,
      })
      return
    }

    const ctx = gsap.context(() => {
      gsap.set(heading, { opacity: 0, y: 20 })
      gsap.set([lead, ...blocks, invite], { opacity: 0, y: 16 })
      gsap.set(dashboard, { opacity: 0, y: 28 })
      gsap.set(fields, { opacity: 0, y: 14 })
      gsap.set(ctaWrap, { opacity: 0, y: 12 })

      const revealTl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top 74%',
          once: true,
        },
      })

      revealTl
        .to(heading, {
          opacity: 1,
          y: 0,
          duration: 0.65,
          ease: 'power3.out',
        })
        .to(
          [lead, ...blocks, invite],
          {
            opacity: 1,
            y: 0,
            duration: 0.55,
            stagger: 0.085,
            ease: 'power3.out',
          },
          '-=0.35'
        )
        .to(
          dashboard,
          {
            opacity: 1,
            y: 0,
            duration: 0.72,
            ease: 'power3.out',
          },
          '-=0.55'
        )
        .to(
          fields,
          {
            opacity: 1,
            y: 0,
            duration: 0.45,
            stagger: 0.08,
            ease: 'power2.out',
          },
          '-=0.35'
        )
        .to(
          ctaWrap,
          {
            opacity: 1,
            y: 0,
            duration: 0.45,
            ease: 'power2.out',
          },
          '-=0.18'
        )
    }, section)

    return () => {
      ctx.revert()
    }
  }, [prefersReducedMotion])

  // Restrained, GPU-only 3D pointer tilt for the floating dashboard (reduced on mobile)
  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || tier === 'mobile' || e.pointerType === 'touch') return
    const card = dashboardTiltRef.current
    if (!card) return
    const rect = card.getBoundingClientRect()
    if (rect.width === 0 || rect.height === 0) return

    const nx = (e.clientX - rect.left) / rect.width - 0.5
    const ny = (e.clientY - rect.top) / rect.height - 0.5

    const rotateY = nx * 9 // max ±4.5deg
    const rotateX = -ny * 7.5 // max ±3.75deg

    card.style.transform = `perspective(1200px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`
  }

  const handlePointerLeave = () => {
    const card = dashboardTiltRef.current
    if (!card) return
    card.style.transform = 'perspective(1200px) rotateX(0deg) rotateY(0deg)'
  }

  // Dashboard logo arrives smoothly over [0.52 -> 1.0] (strictly after top-left logo finishes fading at 0.48)
  const inT = Math.max(0, Math.min(1, (logoTransferProgress - 0.52) / 0.48))
  const easedIn = inT * inT * (3 - 2 * inT)
  const dashboardLogoOpacity = easedIn
  const dashboardLogoScale = 0.88 + easedIn * 0.12
  const dashboardLogoShiftX = (1 - easedIn) * -14
  const dashboardLogoShiftY = (1 - easedIn) * -10
  const lineScaleX = 0.25 + easedIn * 0.75

  return (
    <section
      ref={sectionRef}
      id="work-with-us"
      aria-labelledby="work-with-us-heading"
      className="relative z-[2] scroll-mt-4 overflow-hidden bg-transparent text-white"
    >
      {/* Subtle hairline divider & ambient violet/blue glow behind the floating dashboard */}
      {!standalone && (
        <div
          aria-hidden="true"
          className="mx-auto h-px max-w-7xl bg-gradient-to-r from-transparent via-white/[0.08] to-transparent"
        />
      )}
      <div
        aria-hidden="true"
        className="work-ambient-glow pointer-events-none absolute inset-0"
      />

      <div
        className={[
          'relative z-10 mx-auto grid max-w-7xl grid-cols-1 items-center gap-14 px-5 pb-24 sm:px-8 sm:pb-28 lg:grid-cols-12 lg:gap-16 lg:px-10 lg:pb-36',
          standalone ? 'pt-28 sm:pt-32 lg:pt-36' : 'pt-24 sm:pt-28 lg:pt-36',
        ].join(' ')}
      >
        {/* LEFT COLUMN — Heading & persuasive copy */}
        <div className="lg:col-span-6">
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

          <h2
            ref={headingRef}
            id="work-with-us-heading"
            className="font-display text-[clamp(2.45rem,5.4vw,4.6rem)] font-bold leading-[0.96] tracking-[-0.038em] text-white"
          >
            WORK WITH US
          </h2>

          <p
            ref={leadRef}
            className="mt-5 max-w-[35rem] text-[15.5px] leading-[1.65] text-zinc-200 sm:mt-6 sm:text-[17px]"
          >
            Every great project begins with an idea. At LELANIT, we bring
            creativity, strategy and execution together to turn those ideas into
            experiences that matter.
          </p>

          <div className="mt-9 space-y-6 sm:mt-10 sm:space-y-7">
            {VALUE_BLOCKS.map((block, index) => (
              <div
                key={block.title}
                ref={(el) => {
                  blocksRef.current[index] = el
                }}
                className="border-l border-white/12 pl-5"
              >
                <h3 className="font-display text-[1.06rem] font-semibold tracking-[-0.015em] text-white sm:text-[1.12rem]">
                  {block.title}
                </h3>
                <p className="mt-1.5 max-w-[34rem] text-[14.5px] leading-[1.65] text-zinc-400 sm:text-[15px]">
                  {block.body}
                </p>
              </div>
            ))}
          </div>

          <p
            ref={inviteRef}
            className="mt-9 max-w-[34rem] text-[14.5px] font-medium tracking-[-0.01em] text-zinc-300 sm:mt-10 sm:text-[15.5px]"
          >
            Have an idea, launch, or live experience in mind? Start a conversation
            with LELANIT and shape what comes next.
          </p>
        </div>

        {/* RIGHT COLUMN — Floating 9:16-proportioned 3D project-enquiry dashboard */}
        <div className="flex justify-center lg:col-span-6 lg:justify-end">
          <div
            ref={dashboardOuterRef}
            className="w-full max-w-[304px] sm:max-w-[322px] lg:max-w-[336px]"
            onPointerMove={handlePointerMove}
            onPointerLeave={handlePointerLeave}
          >
            <div className={prefersReducedMotion || tier === 'mobile' ? '' : 'dashboard-float'}>
              <div
                ref={dashboardTiltRef}
                style={{
                  transform: 'perspective(1200px) rotateX(0deg) rotateY(0deg)',
                  transformStyle: 'preserve-3d',
                }}
                className="relative flex min-h-[504px] w-full flex-col justify-between rounded-[28px] border border-white/85 bg-[#fcfcfd] px-5 py-7 text-neutral-950 shadow-[0_38px_95px_-26px_rgba(0,0,0,0.88),0_0_72px_-22px_rgba(124,58,237,0.28)] transition-transform duration-300 ease-out sm:min-h-[536px] sm:px-6 sm:py-8"
              >
                {/* Restrained top-corner glass specular highlight */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-[26px] bg-gradient-to-br from-white/75 via-transparent to-neutral-950/[0.02]"
                />

                {/* Top bezel & synchronized transferred LELANIT wordmark */}
                <div className="relative z-10">
                  <div className="mb-4 flex items-center justify-between text-[10px] font-medium uppercase tracking-[0.2em] text-neutral-400">
                    <span>Project Enquiry</span>
                    <span className="inline-flex items-center gap-1.5">
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 rounded-full bg-violet-600"
                      />
                      <span>Brief</span>
                    </span>
                  </div>

                  {/* [ subtle horizontal line ] LELANIT [ subtle horizontal line ] */}
                  <div
                    aria-hidden={dashboardLogoOpacity < 0.05}
                    style={{
                      opacity: dashboardLogoOpacity,
                    }}
                    className="flex items-center gap-3"
                  >
                    <span
                      style={{ transform: `scaleX(${lineScaleX.toFixed(3)})` }}
                      className="h-px flex-1 origin-right bg-neutral-950/15"
                    />
                    <div
                      style={{
                        transform: `translate3d(${dashboardLogoShiftX.toFixed(2)}px, ${dashboardLogoShiftY.toFixed(2)}px, 0) scale(${dashboardLogoScale.toFixed(3)})`,
                      }}
                    >
                      <LelanitLogo className="h-[15px] w-auto shrink-0 text-neutral-950" />
                    </div>
                    <span
                      style={{ transform: `scaleX(${lineScaleX.toFixed(3)})` }}
                      className="h-px flex-1 origin-left bg-neutral-950/15"
                    />
                  </div>
                </div>

                {/* Project-enquiry preview fields */}
                <div className="relative z-10 mt-6 mb-6 space-y-4">
                  {ENQUIRY_FIELDS.map((field, index) => (
                    <div
                      key={field.label}
                      ref={(el) => {
                        fieldsRef.current[index] = el
                      }}
                    >
                      <div className="mb-1 flex items-center justify-between">
                        <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-neutral-400">
                          {field.label}
                        </span>
                        {field.hasSelector && (
                          <span
                            aria-hidden="true"
                            className="h-1 w-1 rounded-full bg-blue-600/80"
                          />
                        )}
                      </div>
                      <div className="flex items-center justify-between rounded-xl border border-neutral-950/[0.09] bg-neutral-950/[0.02] px-3.5 py-2.5 text-[13px] text-neutral-400">
                        <span className="truncate">{field.placeholder}</span>
                        {field.hasSelector && (
                          <ChevronDown
                            className="ml-2 h-4 w-4 shrink-0 text-neutral-400"
                            strokeWidth={1.75}
                            aria-hidden="true"
                          />
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Bottom CTA connected to the central Work With Us enquiry experience */}
                <div ref={ctaWrapRef} className="relative z-10">
                  <button
                    type="button"
                    data-cta="fill-the-details"
                    onClick={() => onOpenEnquiry?.()}
                    className="w-full rounded-xl bg-neutral-950 px-5 py-3 text-[12px] font-semibold uppercase tracking-[0.15em] text-white transition-[background-color,box-shadow,transform] duration-300 ease-out hover:bg-neutral-500 hover:shadow-[0_10px_24px_-10px_rgba(10,10,10,0.45)] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-950"
                  >
                    FILL THE DETAILS
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
