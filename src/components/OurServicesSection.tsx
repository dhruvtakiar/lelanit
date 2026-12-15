import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import {
  ArrowLeft,
  ArrowUpRight,
  Calendar,
  Megaphone,
  Monitor,
  PenTool,
  Sparkles,
  Video,
  type LucideIcon,
} from 'lucide-react'
import type { ServiceSlug } from '../data/servicesData'
import { useViewportAndMotion } from '../hooks/useViewportAndMotion'

interface ServiceItem {
  slug: ServiceSlug
  href: `/services/${ServiceSlug}`
  title: string
  description: string
  Icon: LucideIcon
}

const SERVICES: ServiceItem[] = [
  {
    slug: 'event-management',
    href: '/services/event-management',
    title: 'Event Management & Concert Production',
    description:
      'Creating and managing memorable events, live shows and concert experiences from planning to execution.',
    Icon: Calendar,
  },
  {
    slug: 'brand-activations',
    href: '/services/brand-activations',
    title: 'Experiential Marketing & Brand Activations',
    description:
      'Bringing brands closer to audiences through immersive experiences and engaging brand activations.',
    Icon: Sparkles,
  },
  {
    slug: 'marketing-promotions',
    href: '/services/marketing-promotions',
    title: 'Marketing & Promotions',
    description:
      'Developing creative marketing campaigns and promotional strategies that help brands reach their audiences.',
    Icon: Megaphone,
  },
  {
    slug: 'graphic-design',
    href: '/services/graphic-design',
    title: 'Graphic Designing',
    description:
      "Creating distinctive visual identities, designs and creative assets that communicate a brand's personality.",
    Icon: PenTool,
  },
  {
    slug: 'video-production',
    href: '/services/video-production',
    title: 'Video Editing & Creative Production',
    description:
      'Producing engaging visual content through creative storytelling, video editing and production.',
    Icon: Video,
  },
  {
    slug: 'web-development',
    href: '/services/web-development',
    title: 'Website Design & Development',
    description:
      'Designing and developing modern, responsive digital experiences for businesses and brands.',
    Icon: Monitor,
  },
]

interface OurServicesSectionProps {
  standalone?: boolean
  onSelectService?: (slug: ServiceSlug) => void
  onBackHome?: () => void
}

export function OurServicesSection({
  standalone = false,
  onSelectService,
  onBackHome,
}: OurServicesSectionProps) {
  const { prefersReducedMotion } = useViewportAndMotion()
  const sectionRef = useRef<HTMLElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const cardsRef = useRef<Array<HTMLElement | null>>([])

  useEffect(() => {
    const section = sectionRef.current
    const heading = headingRef.current
    const cards = cardsRef.current.filter((el): el is HTMLElement => el !== null)
    if (!section || !heading || cards.length === 0) return

    if (prefersReducedMotion) {
      gsap.set([heading, ...cards], { opacity: 1, y: 0 })
      return
    }

    let revealed = false
    gsap.set(heading, { opacity: 0, y: 18 })
    gsap.set(cards, { opacity: 0, y: 24 })

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && !revealed) {
            revealed = true
            const tl = gsap.timeline()
            tl.to(heading, {
              opacity: 1,
              y: 0,
              duration: 0.65,
              ease: 'power3.out',
            }).to(
              cards,
              {
                opacity: 1,
                y: 0,
                duration: 0.6,
                stagger: 0.075,
                ease: 'power3.out',
              },
              '-=0.35'
            )
            observer.disconnect()
            break
          }
        }
      },
      { threshold: 0.14 }
    )

    observer.observe(section)
    return () => observer.disconnect()
  }, [prefersReducedMotion])

  return (
    <section
      ref={sectionRef}
      id="services"
      aria-labelledby="our-services-heading"
      className="relative z-[2] scroll-mt-0 overflow-hidden bg-transparent text-white"
    >
      {/* Gradual smooth transition from near-white Hero (#FAFAFC) into deep dark theme on homepage */}
      {!standalone && (
        <div
          aria-hidden="true"
          className="hero-to-dark-transition pointer-events-none h-56 w-full sm:h-72 lg:h-80"
        />
      )}

      {/* Restrained dark-violet ambient lighting */}
      <div
        aria-hidden="true"
        className={[
          'services-ambient-glow pointer-events-none absolute inset-x-0 bottom-0',
          standalone ? 'top-0' : 'top-48',
        ].join(' ')}
      />

      <div
        className={[
          'relative z-10 mx-auto max-w-7xl px-5 pb-24 sm:px-8 sm:pb-28 lg:px-10 lg:pb-36',
          standalone ? 'pt-28 sm:pt-32 lg:pt-36' : 'pt-10 sm:pt-12 lg:pt-14',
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

        <h2
          ref={headingRef}
          id="our-services-heading"
          className="font-display mb-12 text-[clamp(2.35rem,5.2vw,4.35rem)] font-bold leading-[0.98] tracking-[-0.035em] text-white sm:mb-14 lg:mb-16"
        >
          OUR SERVICES
        </h2>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {SERVICES.map((service, index) => {
            const { Icon } = service
            return (
              <a
                key={service.slug}
                href={service.href}
                ref={(el) => {
                  cardsRef.current[index] = el
                }}
                onClick={(e) => {
                  if (
                    onSelectService &&
                    !e.metaKey &&
                    !e.ctrlKey &&
                    !e.shiftKey &&
                    !e.altKey &&
                    e.button === 0
                  ) {
                    e.preventDefault()
                    onSelectService(service.slug)
                  }
                }}
                className="group relative flex h-full min-h-[260px] flex-col justify-between rounded-[22px] border border-white/[0.09] bg-[#0e0e13] p-7 transition-[background-color,border-color,box-shadow,transform] duration-300 ease-out hover:-translate-y-1 hover:border-violet-400/60 hover:bg-[#6d28d9] hover:shadow-[0_24px_56px_-16px_rgba(124,58,237,0.52)] focus-visible:-translate-y-1 focus-visible:border-violet-400/70 focus-visible:bg-[#6d28d9] focus-visible:shadow-[0_24px_56px_-16px_rgba(124,58,237,0.52)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:min-h-[280px] sm:p-8"
              >
                <div className="mb-10 flex items-start justify-between gap-4 sm:mb-12">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/[0.03] text-violet-400 transition-[background-color,color,transform] duration-300 ease-out group-hover:bg-white/15 group-hover:text-white group-focus-visible:bg-white/15 group-focus-visible:text-white">
                    <Icon
                      className="h-6 w-6"
                      strokeWidth={1.7}
                      aria-hidden="true"
                    />
                  </div>

                  <span
                    aria-hidden="true"
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-violet-500/45 text-violet-300 transition-[background-color,border-color,color,transform] duration-300 ease-out group-hover:border-white group-hover:bg-white group-hover:text-violet-700 group-focus-visible:border-white group-focus-visible:bg-white group-focus-visible:text-violet-700"
                  >
                    <ArrowUpRight
                      className="h-4 w-4 transition-transform duration-300 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-focus-visible:translate-x-0.5 group-focus-visible:-translate-y-0.5"
                      strokeWidth={1.9}
                    />
                  </span>
                </div>

                <div className="mt-auto">
                  <h3 className="font-display text-[1.22rem] font-semibold leading-[1.25] tracking-[-0.02em] text-white sm:text-[1.3rem]">
                    {service.title}
                  </h3>
                  <p className="mt-3 text-[14.5px] leading-[1.6] text-zinc-400 transition-colors duration-300 ease-out group-hover:text-violet-50/90 group-focus-visible:text-violet-50/90">
                    {service.description}
                  </p>
                </div>
              </a>
            )
          })}
        </div>
      </div>
    </section>
  )
}
