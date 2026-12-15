import { useEffect, useId, useRef, useState } from 'react'
import { Menu, X } from 'lucide-react'
import type { AuthView } from './AuthExperience'
import { LelanitLogo } from './LelanitLogo'

interface NavItem {
  label: string
  href: string
  routePath?: string
  kind: 'route' | 'contact' | 'login' | 'signup'
  id: 'home' | 'services' | 'work' | 'about' | 'contact' | 'login' | 'signup'
}

const NAV_ITEMS: NavItem[] = [
  { id: 'home', label: 'Home', href: '/', routePath: '/', kind: 'route' },
  { id: 'services', label: 'Our Services', href: '/services', routePath: '/services', kind: 'route' },
  { id: 'work', label: 'Work With Us', href: '/work-with-us', routePath: '/work-with-us', kind: 'route' },
  { id: 'about', label: 'About Us', href: '/about', routePath: '/about', kind: 'route' },
  { id: 'contact', label: 'Contact Us', href: '/#contact', kind: 'contact' },
  { id: 'login', label: 'Login', href: '#login', kind: 'login' },
  { id: 'signup', label: 'Sign Up', href: '#signup', kind: 'signup' },
]

interface NavbarProps {
  activeSection?: 'home' | 'services' | 'work' | 'about' | 'contact'
  darkSurface?: boolean
  logoTransferProgress?: number
  currentPath?: string
  onOpenAuth?: (view: AuthView) => void
  onNavigateRoute?: (path: string) => void
  onNavigateHomeSection?: (sectionHash: string) => void
}

export function Navbar({
  activeSection = 'home',
  darkSurface = false,
  logoTransferProgress = 0,
  currentPath = '/',
  onOpenAuth,
  onNavigateRoute,
  onNavigateHomeSection,
}: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false)
  const navRef = useRef<HTMLElement>(null)
  const toggleBtnRef = useRef<HTMLButtonElement>(null)
  const menuId = useId()

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && menuOpen) {
        setMenuOpen(false)
        toggleBtnRef.current?.focus()
      }
    }

    const handlePointerDown = (event: PointerEvent) => {
      if (
        menuOpen &&
        navRef.current &&
        !navRef.current.contains(event.target as Node)
      ) {
        setMenuOpen(false)
      }
    }

    const mq = window.matchMedia('(min-width: 1024px)')
    const handleMediaChange = (e: MediaQueryListEvent) => {
      if (e.matches) setMenuOpen(false)
    }

    window.addEventListener('keydown', handleKeyDown)
    document.addEventListener('pointerdown', handlePointerDown)
    mq.addEventListener('change', handleMediaChange)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('pointerdown', handlePointerDown)
      mq.removeEventListener('change', handleMediaChange)
    }
  }, [menuOpen])

  const handleNavClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    item: NavItem
  ) => {
    if (item.id === 'login' || item.id === 'signup') {
      event.preventDefault()
      setMenuOpen(false)
      onOpenAuth?.(item.id)
      return
    }

    if (item.kind === 'contact') {
      if (
        !event.metaKey &&
        !event.ctrlKey &&
        !event.shiftKey &&
        !event.altKey &&
        event.button === 0
      ) {
        event.preventDefault()
        setMenuOpen(false)
        onNavigateHomeSection?.('#contact')
      } else {
        setMenuOpen(false)
      }
      return
    }

    if (
      item.kind === 'route' &&
      item.routePath &&
      !event.metaKey &&
      !event.ctrlKey &&
      !event.shiftKey &&
      !event.altKey &&
      event.button === 0
    ) {
      event.preventDefault()
      setMenuOpen(false)
      if (item.routePath === '/' && currentPath === '/') {
        onNavigateHomeSection?.('#top')
      } else {
        onNavigateRoute?.(item.routePath)
      }
      return
    }

    setMenuOpen(false)
  }

  // Smooth choreographed hand-off over [0 -> 0.48], reaching zero cleanly before
  // the dashboard wordmark emerges over [0.52 -> 1.0]. Never two visible logos.
  const clampedProgress = Math.max(0, Math.min(1, logoTransferProgress))
  const outT = Math.min(1, clampedProgress / 0.48)
  const easedOut = outT * outT * (3 - 2 * outT)
  const logoOpacity = Math.max(0, 1 - easedOut)
  const logoHidden = logoOpacity <= 0.015
  const logoShiftX = easedOut * 56
  const logoShiftY = easedOut * 22
  const logoScale = 1 - easedOut * 0.16

  const glassPillClass = darkSurface ? 'glass-surface-dark' : 'glass-surface'
  const glassMenuClass = darkSurface
    ? 'glass-surface-menu-dark'
    : 'glass-surface-menu'

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 px-5 pt-4 sm:px-8 sm:pt-5 lg:px-10 lg:pt-6">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
        {/* Independent LELANIT Logo positioned outside the glass navbar on the left */}
        <a
          href="/"
          aria-label="LELANIT — Home"
          aria-hidden={logoHidden}
          tabIndex={logoHidden ? -1 : undefined}
          onClick={(e) => {
            if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
              e.preventDefault()
              setMenuOpen(false)
              if (currentPath === '/') {
                onNavigateHomeSection?.('#top')
              } else {
                onNavigateRoute?.('/')
              }
            }
          }}
          style={{
            opacity: logoOpacity,
            transform: `translate3d(${logoShiftX.toFixed(2)}px, ${logoShiftY.toFixed(2)}px, 0) scale(${logoScale.toFixed(3)})`,
            transformOrigin: 'left center',
            willChange: clampedProgress > 0 && clampedProgress < 1 ? 'transform, opacity' : 'auto',
          }}
          className={[
            'inline-flex shrink-0 items-center rounded-md py-1 transition-colors duration-300 hover:opacity-75',
            logoHidden ? 'pointer-events-none' : 'pointer-events-auto',
            darkSurface ? 'text-white' : 'text-neutral-950',
          ].join(' ')}
        >
          <LelanitLogo className="h-[22px] w-auto sm:h-[26px] lg:h-[28px]" />
        </a>

        {/* Single semantic navigation landmark adapting smoothly across light and dark surfaces */}
        <nav
          ref={navRef}
          aria-label="Primary"
          className="pointer-events-auto relative flex items-center"
        >
          {/* Mobile & tablet glass hamburger toggle */}
          <button
            ref={toggleBtnRef}
            type="button"
            aria-expanded={menuOpen}
            aria-controls={menuId}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMenuOpen((prev) => !prev)}
            className={[
              glassPillClass,
              'inline-flex h-11 w-11 items-center justify-center rounded-full transition-[transform,background-color,border-color,color,box-shadow] duration-300 active:scale-95 lg:hidden',
              darkSurface
                ? 'text-white hover:bg-white/15'
                : 'text-neutral-950 hover:bg-white/90',
            ].join(' ')}
          >
            {menuOpen ? (
              <X className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <Menu className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden="true" />
            )}
          </button>

          {/* Navigation items in exact required order */}
          <ul
            id={menuId}
            className={[
              menuOpen
                ? `${glassMenuClass} mobile-menu-enter absolute right-0 top-[calc(100%+0.625rem)] flex w-[min(82vw,17.5rem)] flex-col gap-1 rounded-3xl p-2.5`
                : 'hidden',
              'lg:static lg:flex lg:w-auto lg:flex-row lg:items-center lg:gap-1 lg:rounded-full lg:px-3 lg:py-2 lg:transition-[background,background-color,border-color,box-shadow] lg:duration-500 lg:ease-out',
              darkSurface ? 'lg:glass-surface-dark' : 'lg:glass-surface',
            ].join(' ')}
          >
            {NAV_ITEMS.map((item) => {
              const isCurrent =
                (item.id === 'home' && activeSection === 'home') ||
                (item.id === 'services' && activeSection === 'services') ||
                (item.id === 'work' && activeSection === 'work') ||
                (item.id === 'about' && activeSection === 'about') ||
                (item.id === 'contact' && activeSection === 'contact')

              if (item.kind === 'login') {
                return (
                  <li
                    key={item.label}
                    className={[
                      'mt-1.5 border-t pt-2 lg:ml-2 lg:mt-0 lg:border-l lg:border-t-0 lg:pl-2.5 lg:pt-0',
                      darkSurface
                        ? 'border-white/12'
                        : 'border-neutral-950/10',
                    ].join(' ')}
                  >
                    <a
                      href={item.href}
                      onClick={(e) => handleNavClick(e, item)}
                      className={[
                        'flex w-full items-center justify-center rounded-full border px-4 py-2 text-[13.5px] font-medium tracking-[-0.01em] transition-[background-color,border-color,color,transform] duration-200 active:scale-[0.97] lg:w-auto lg:px-3.5 lg:py-1.5 lg:text-[13px]',
                        darkSurface
                          ? 'border-white/20 bg-white/5 text-white hover:border-white/40 hover:bg-white/12'
                          : 'border-neutral-950/15 bg-white/60 text-neutral-900 hover:border-neutral-950/35 hover:bg-neutral-950/[0.04]',
                      ].join(' ')}
                    >
                      {item.label}
                    </a>
                  </li>
                )
              }

              if (item.kind === 'signup') {
                return (
                  <li key={item.label} className="mt-1 lg:ml-1 lg:mt-0">
                    <a
                      href={item.href}
                      onClick={(e) => handleNavClick(e, item)}
                      className={[
                        'flex w-full items-center justify-center rounded-full px-4 py-2 text-[13.5px] font-medium tracking-[-0.01em] transition-[background-color,color,box-shadow,transform] duration-200 active:scale-[0.97] lg:w-auto lg:px-4 lg:py-1.5 lg:text-[13px]',
                        darkSurface
                          ? 'bg-white text-neutral-950 shadow-[0_4px_16px_-4px_rgba(255,255,255,0.3)] hover:bg-neutral-200'
                          : 'bg-neutral-950 text-white shadow-[0_4px_14px_-4px_rgba(10,10,10,0.45)] hover:bg-neutral-800 hover:shadow-[0_6px_18px_-4px_rgba(37,99,235,0.35)]',
                      ].join(' ')}
                    >
                      {item.label}
                    </a>
                  </li>
                )
              }

              return (
                <li key={item.label}>
                  <a
                    href={item.href}
                    aria-current={isCurrent ? 'page' : undefined}
                    onClick={(e) => handleNavClick(e, item)}
                    className={[
                      'flex items-center justify-between whitespace-nowrap rounded-full px-3.5 py-2 text-[14px] tracking-[-0.01em] transition-[background-color,color] duration-200 lg:justify-center lg:px-3.5 lg:py-1.5 lg:text-[13px]',
                      isCurrent
                        ? darkSurface
                          ? 'bg-white/14 font-semibold text-white'
                          : 'bg-neutral-950/[0.08] font-semibold text-neutral-950'
                        : darkSurface
                          ? 'font-medium text-zinc-200 hover:bg-white/[0.1] hover:text-white'
                          : 'font-medium text-neutral-700 hover:bg-neutral-950/[0.05] hover:text-neutral-950',
                    ].join(' ')}
                  >
                    <span>{item.label}</span>
                    {isCurrent && (
                      <span
                        aria-hidden="true"
                        className={[
                          'ml-1.5 inline-block h-1.5 w-1.5 rounded-full lg:hidden',
                          darkSurface ? 'bg-violet-400' : 'bg-blue-600',
                        ].join(' ')}
                      />
                    )}
                  </a>
                </li>
              )
            })}
          </ul>
        </nav>
      </div>
    </header>
  )
}
