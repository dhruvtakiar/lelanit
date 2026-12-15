import { ArrowUpRight } from 'lucide-react'
import { LelanitLogo } from './LelanitLogo'

interface QuickNavLink {
  label: string
  hash: string
  accent: 'violet' | 'blue'
}

const QUICK_NAV_LINKS: QuickNavLink[] = [
  { label: 'Home', hash: '#top', accent: 'blue' },
  { label: 'Our Services', hash: '#services', accent: 'violet' },
  { label: 'Work With Us', hash: '#work-with-us', accent: 'blue' },
  { label: 'About Us', hash: '#about', accent: 'violet' },
]

interface QuickNavigationSectionProps {
  onNavigateHomeSection: (sectionHash: string) => void
}

/**
 * Compact, minimalistic concluding Quick Navigation bar placed at the bottom of the homepage
 * immediately after Contact Us. Supports smooth scrolling on the homepage and cross-route jumps.
 */
export function QuickNavigationSection({
  onNavigateHomeSection,
}: QuickNavigationSectionProps) {
  return (
    <footer
      aria-label="Quick Navigation"
      className="relative z-[2] overflow-hidden bg-transparent text-white"
    >
      <div
        aria-hidden="true"
        className="mx-auto h-px max-w-7xl bg-gradient-to-r from-transparent via-white/[0.08] to-transparent"
      />

      <div className="relative z-10 mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-5 py-12 sm:px-8 sm:py-14 lg:flex-row lg:items-center lg:px-10 lg:py-16">
        <div className="flex items-center gap-3.5">
          <LelanitLogo className="h-[16px] w-auto text-white/85" />
          <span aria-hidden="true" className="h-3.5 w-px bg-white/15" />
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-zinc-500">
            QUICK NAVIGATION
          </p>
        </div>

        <nav aria-label="Homepage sections" className="w-full lg:w-auto">
          <ul className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            {QUICK_NAV_LINKS.map((item) => (
              <li key={item.hash}>
                <a
                  href={`/${item.hash === '#top' ? '' : item.hash}`}
                  onClick={(e) => {
                    if (
                      !e.metaKey &&
                      !e.ctrlKey &&
                      !e.shiftKey &&
                      !e.altKey &&
                      e.button === 0
                    ) {
                      e.preventDefault()
                      onNavigateHomeSection(item.hash)
                    }
                  }}
                  className={[
                    'group inline-flex items-center gap-2 rounded-full border border-white/[0.1] bg-[#0e0e14]/85 px-4 py-2 text-[13px] font-medium tracking-[-0.01em] text-zinc-300 backdrop-blur-md transition-[transform,background-color,border-color,color,box-shadow] duration-250 ease-out hover:-translate-y-0.5 hover:text-white active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:px-5 sm:py-2.5',
                    item.accent === 'violet'
                      ? 'hover:border-violet-400/55 hover:bg-violet-500/[0.1] hover:shadow-[0_10px_28px_-10px_rgba(124,58,237,0.45)]'
                      : 'hover:border-blue-400/55 hover:bg-blue-500/[0.1] hover:shadow-[0_10px_28px_-10px_rgba(37,99,235,0.45)]',
                  ].join(' ')}
                >
                  <span>{item.label}</span>
                  <ArrowUpRight
                    className={[
                      'h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5',
                      item.accent === 'violet'
                        ? 'text-violet-400/80 group-hover:text-violet-300'
                        : 'text-blue-400/80 group-hover:text-blue-300',
                    ].join(' ')}
                    strokeWidth={1.9}
                    aria-hidden="true"
                  />
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  )
}
