import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Clock, Mail, MessageCircle, Phone } from 'lucide-react'
import { useViewportAndMotion } from '../hooks/useViewportAndMotion'

gsap.registerPlugin(ScrollTrigger)

interface ContactDetail {
  label: string
  value: string
  href?: string
  external?: boolean
  Icon: typeof Mail
}

const OFFICIAL_CONTACT_DETAILS: ContactDetail[] = [
  {
    label: 'EMAIL ADDRESS',
    value: 'business@lelanit.in',
    href: 'mailto:business@lelanit.in',
    Icon: Mail,
  },
  {
    label: 'CONTACT NUMBER',
    value: '+91 84080 42806',
    href: 'tel:+918408042806',
    Icon: Phone,
  },
  {
    label: 'WHATSAPP NUMBER',
    value: '+91 84080 42806',
    href: 'https://wa.me/918408042806',
    external: true,
    Icon: MessageCircle,
  },
  {
    label: 'AVAILABILITY',
    value: '24/7 (by appointment)',
    Icon: Clock,
  },
]

interface SocialChannel {
  name: string
  tooltip?: string
  ariaLabel: string
  href: string
  external?: boolean
  configured: boolean
  accent: 'blue' | 'violet'
  renderIcon: () => React.ReactNode
}

const SOCIAL_CHANNELS: SocialChannel[] = [
  {
    name: 'LinkedIn',
    ariaLabel: 'LinkedIn (coming soon)',
    href: '#linkedin',
    configured: false,
    accent: 'blue',
    renderIcon: () => (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-5 w-5"
        aria-hidden="true"
      >
        <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z" />
        <rect width="4" height="12" x="2" y="9" />
        <circle cx="4" cy="4" r="2" />
      </svg>
    ),
  },
  {
    name: 'Instagram',
    ariaLabel: 'Instagram (coming soon)',
    href: '#instagram',
    configured: false,
    accent: 'violet',
    renderIcon: () => (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-5 w-5"
        aria-hidden="true"
      >
        <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
      </svg>
    ),
  },
  {
    name: 'WhatsApp',
    tooltip: 'WhatsApp',
    ariaLabel: 'Chat on WhatsApp with +91 84080 42806',
    href: 'https://wa.me/918408042806',
    external: true,
    configured: true,
    accent: 'blue',
    renderIcon: () => (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-5 w-5"
        aria-hidden="true"
      >
        <path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9z" />
        <path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1" />
      </svg>
    ),
  },
  {
    name: 'Phone',
    tooltip: 'Phone',
    ariaLabel: 'Call +91 84080 42806',
    href: 'tel:+918408042806',
    configured: true,
    accent: 'violet',
    renderIcon: () => (
      <Phone className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
    ),
  },
  {
    name: 'Gmail',
    tooltip: 'Email',
    ariaLabel: 'Email business@lelanit.in',
    href: 'mailto:business@lelanit.in',
    configured: true,
    accent: 'blue',
    renderIcon: () => (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-5 w-5"
        aria-hidden="true"
      >
        <rect width="20" height="16" x="2" y="4" rx="2.5" />
        <path d="M22 6l-10 7L2 6" />
      </svg>
    ),
  },
]

export function ContactUsSection() {
  const { prefersReducedMotion } = useViewportAndMotion()
  const sectionRef = useRef<HTMLElement>(null)
  const leftRef = useRef<HTMLDivElement>(null)
  const rightRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const section = sectionRef.current
    const left = leftRef.current
    const right = rightRef.current
    if (!section || !left || !right) return

    if (prefersReducedMotion) {
      gsap.set([left, right], { opacity: 1, y: 0 })
      return
    }

    const ctx = gsap.context(() => {
      gsap.set([left, right], { opacity: 0, y: 20 })

      gsap.to([left, right], {
        opacity: 1,
        y: 0,
        duration: 0.65,
        stagger: 0.12,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: section,
          start: 'top 78%',
          once: true,
        },
      })
    }, section)

    return () => ctx.revert()
  }, [prefersReducedMotion])

  return (
    <section
      ref={sectionRef}
      id="contact"
      aria-labelledby="contact-us-heading"
      className="relative z-[2] scroll-mt-4 overflow-hidden bg-transparent text-white"
    >
      <div
        aria-hidden="true"
        className="mx-auto h-px max-w-7xl bg-gradient-to-r from-transparent via-white/[0.08] to-transparent"
      />
      <div
        aria-hidden="true"
        className="contact-ambient-glow pointer-events-none absolute inset-0"
      />

      <div className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 items-start gap-14 px-5 py-24 sm:px-8 sm:py-28 lg:grid-cols-12 lg:items-end lg:gap-16 lg:px-10 lg:py-32">
        {/* Left Side: Heading, invitation & official contact details */}
        <div ref={leftRef} className="lg:col-span-6">
          <h2
            id="contact-us-heading"
            className="font-display text-[clamp(2.45rem,5.4vw,4.6rem)] font-bold leading-[0.96] tracking-[-0.038em] text-white"
          >
            CONTACT US
          </h2>

          <p className="mt-5 max-w-[32rem] text-[15.5px] leading-[1.65] text-zinc-400 sm:mt-6 sm:text-[16.5px]">
            Ready to shape a live event, brand activation, or digital build?
            Reach out directly and start the conversation with LELANIT.
          </p>

          <dl className="mt-10 grid grid-cols-1 gap-6 border-t border-white/[0.08] pt-8 sm:grid-cols-2 sm:gap-x-10 sm:gap-y-7">
            {OFFICIAL_CONTACT_DETAILS.map((item) => {
              const { Icon } = item
              return (
                <div key={item.label}>
                  <dt className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-zinc-500">
                    <Icon className="h-3.5 w-3.5 text-violet-400/85" strokeWidth={1.8} aria-hidden="true" />
                    <span>{item.label}</span>
                  </dt>
                  <dd className="mt-1.5 text-[15px] font-medium tracking-[-0.01em] text-zinc-100 sm:text-[15.5px]">
                    {item.href ? (
                      <a
                        href={item.href}
                        target={item.external ? '_blank' : undefined}
                        rel={item.external ? 'noopener noreferrer' : undefined}
                        className="inline-block rounded transition-colors duration-200 hover:text-violet-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                      >
                        {item.value}
                      </a>
                    ) : (
                      item.value
                    )}
                  </dd>
                </div>
              )
            })}
          </dl>
        </div>

        {/* Right Side: Social & direct communication channels */}
        <div ref={rightRef} className="lg:col-span-6 lg:pb-1">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-zinc-500">
            CONNECT WITH LELANIT
          </p>

          <div className="mt-5 grid grid-cols-2 gap-3.5 sm:grid-cols-5 sm:gap-4">
            {SOCIAL_CHANNELS.map((channel) => (
              <a
                key={channel.name}
                href={channel.href}
                target={channel.external ? '_blank' : undefined}
                rel={channel.external ? 'noopener noreferrer' : undefined}
                title={channel.tooltip}
                aria-label={channel.ariaLabel}
                aria-disabled={channel.configured ? undefined : true}
                onClick={channel.configured ? undefined : (e) => e.preventDefault()}
                className={[
                  'group relative flex flex-col items-center justify-center gap-2.5 rounded-2xl border border-white/[0.09] bg-[#0e0e14] px-3 py-5 text-zinc-300 transition-[transform,background-color,border-color,color,box-shadow] duration-300 ease-out hover:-translate-y-1 hover:text-white focus-visible:-translate-y-1 focus-visible:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white',
                  channel.accent === 'violet'
                    ? 'hover:border-violet-400/55 hover:bg-violet-500/[0.09] hover:shadow-[0_14px_34px_-12px_rgba(124,58,237,0.42)] focus-visible:border-violet-400/65'
                    : 'hover:border-blue-400/55 hover:bg-blue-500/[0.09] hover:shadow-[0_14px_34px_-12px_rgba(37,99,235,0.42)] focus-visible:border-blue-400/65',
                ].join(' ')}
              >
                {channel.tooltip && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 translate-y-1 whitespace-nowrap rounded-md border border-white/15 bg-[#161620] px-2 py-0.5 text-[11px] font-medium text-zinc-100 opacity-0 shadow-lg transition-[opacity,transform] duration-200 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100"
                  >
                    {channel.tooltip}
                  </span>
                )}
                <span
                  className={[
                    'transition-transform duration-300 ease-out group-hover:scale-110',
                    channel.accent === 'violet'
                      ? 'text-violet-400 group-hover:text-violet-300'
                      : 'text-blue-400 group-hover:text-blue-300',
                  ].join(' ')}
                >
                  {channel.renderIcon()}
                </span>
                <span className="text-[12px] font-medium tracking-[-0.01em] text-zinc-300 transition-colors duration-200 group-hover:text-white">
                  {channel.name}
                </span>
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
