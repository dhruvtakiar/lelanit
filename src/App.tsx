import { useCallback, useEffect, useRef, useState } from 'react'
import { AboutUsSection } from './components/AboutUsSection'
import { AuthExperience, type AuthView } from './components/AuthExperience'
import { ContactUsSection } from './components/ContactUsSection'
import { DarkSectionsParticlesCanvas } from './components/DarkSectionsParticlesCanvas'
import { HeroSection } from './components/HeroSection'
import { Navbar } from './components/Navbar'
import { OurServicesSection } from './components/OurServicesSection'
import { WorkWithUsSection } from './components/WorkWithUsSection'
import { useViewportAndMotion } from './hooks/useViewportAndMotion'

type ActiveSection = 'home' | 'services' | 'work' | 'about' | 'contact'

function getAuthFromHash(): AuthView | null {
  if (typeof window === 'undefined') return null
  if (window.location.hash === '#login') return 'login'
  if (window.location.hash === '#signup') return 'signup'
  return null
}

export function App() {
  const { tier, prefersReducedMotion } = useViewportAndMotion()
  const [scrollState, setScrollState] = useState<{
    activeSection: ActiveSection
    darkSurface: boolean
    logoTransferProgress: number
  }>({
    activeSection: 'home',
    darkSurface: false,
    logoTransferProgress: 0,
  })
  const [authView, setAuthView] = useState<AuthView | null>(() => getAuthFromHash())
  const homepageShellRef = useRef<HTMLDivElement>(null)
  const lastTriggerRef = useRef<HTMLElement | null>(null)

  const handleOpenAuth = useCallback((nextView: AuthView) => {
    lastTriggerRef.current = document.activeElement as HTMLElement | null
    setAuthView(nextView)
    const targetHash = `#${nextView}`
    if (window.location.hash !== targetHash) {
      window.history.pushState({ auth: nextView }, '', targetHash)
    }
  }, [])

  const handleAuthViewChange = useCallback((nextView: AuthView) => {
    setAuthView(nextView)
    const targetHash = `#${nextView}`
    if (window.location.hash !== targetHash) {
      window.history.replaceState({ auth: nextView }, '', targetHash)
    }
  }, [])

  const handleCloseAuth = useCallback(() => {
    setAuthView(null)
    if (window.location.hash === '#login' || window.location.hash === '#signup') {
      window.history.replaceState(null, '', window.location.pathname + window.location.search)
    }
    requestAnimationFrame(() => {
      lastTriggerRef.current?.focus()
    })
  }, [])

  // Support browser back/forward navigation between homepage and #login / #signup
  useEffect(() => {
    const syncWithLocation = () => {
      const hashAuth = getAuthFromHash()
      setAuthView(hashAuth)
    }
    window.addEventListener('popstate', syncWithLocation)
    window.addEventListener('hashchange', syncWithLocation)
    return () => {
      window.removeEventListener('popstate', syncWithLocation)
      window.removeEventListener('hashchange', syncWithLocation)
    }
  }, [])

  useEffect(() => {
    let rafId = 0

    const updateFromScroll = () => {
      const servicesEl = document.getElementById('services')
      const workEl = document.getElementById('work-with-us')
      const aboutEl = document.getElementById('about')
      const contactEl = document.getElementById('contact')
      if (!servicesEl) return

      const vh = window.innerHeight || 900
      const servicesTop = servicesEl.getBoundingClientRect().top
      const workTop = workEl ? workEl.getBoundingClientRect().top : Infinity
      const aboutTop = aboutEl ? aboutEl.getBoundingClientRect().top : Infinity
      const contactTop = contactEl ? contactEl.getBoundingClientRect().top : Infinity

      let nextActive: ActiveSection = 'home'
      if (contactTop <= vh * 0.45) {
        nextActive = 'contact'
      } else if (aboutTop <= vh * 0.38) {
        nextActive = 'about'
      } else if (workTop <= vh * 0.35) {
        nextActive = 'work'
      } else if (servicesTop <= 140) {
        nextActive = 'services'
      }

      const nextDark = servicesTop <= -160

      // Logo remains top-left in Hero & Our Services, transfers into the WORK WITH US
      // dashboard while viewing that section, and reverses cleanly back to top-left
      // as WORK WITH US leaves the viewport into ABOUT US & CONTACT US.
      let rawTransfer = 0
      if (workEl) {
        const workRect = workEl.getBoundingClientRect()
        const enterStart = vh * 0.56
        const enterEnd = vh * 0.16
        const exitStart = vh * 0.58
        const exitEnd = vh * 0.22

        const enterProgress = Math.max(
          0,
          Math.min(1, (enterStart - workRect.top) / Math.max(1, enterStart - enterEnd))
        )
        const exitRemaining = Math.max(
          0,
          Math.min(1, (workRect.bottom - exitEnd) / Math.max(1, exitStart - exitEnd))
        )
        rawTransfer = Math.min(enterProgress, exitRemaining)
      }

      setScrollState((prev) => {
        if (
          prev.activeSection === nextActive &&
          prev.darkSurface === nextDark &&
          Math.abs(prev.logoTransferProgress - rawTransfer) < 0.002
        ) {
          return prev
        }
        return {
          activeSection: nextActive,
          darkSurface: nextDark,
          logoTransferProgress: rawTransfer,
        }
      })
    }

    const scheduleUpdate = () => {
      if (rafId) return
      rafId = requestAnimationFrame(() => {
        rafId = 0
        updateFromScroll()
      })
    }

    updateFromScroll()
    window.addEventListener('scroll', scheduleUpdate, { passive: true })
    window.addEventListener('resize', scheduleUpdate, { passive: true })
    window.addEventListener('hashchange', updateFromScroll)

    return () => {
      if (rafId) cancelAnimationFrame(rafId)
      window.removeEventListener('scroll', scheduleUpdate)
      window.removeEventListener('resize', scheduleUpdate)
      window.removeEventListener('hashchange', updateFromScroll)
    }
  }, [])

  return (
    <div className="min-h-dvh bg-[#fafafc] text-neutral-950">
      <div
        ref={homepageShellRef}
        inert={authView !== null}
        aria-hidden={authView !== null}
        className="origin-center"
      >
        <Navbar
          activeSection={scrollState.activeSection}
          darkSurface={scrollState.darkSurface}
          logoTransferProgress={scrollState.logoTransferProgress}
          onOpenAuth={handleOpenAuth}
        />
        <main>
          <HeroSection />
          <div className="relative bg-[#07070a]">
            <DarkSectionsParticlesCanvas
              tier={tier}
              prefersReducedMotion={prefersReducedMotion}
            />
            <OurServicesSection />
            <WorkWithUsSection logoTransferProgress={scrollState.logoTransferProgress} />
            <AboutUsSection />
            <ContactUsSection />
          </div>
        </main>
      </div>

      {authView !== null && (
        <AuthExperience
          view={authView}
          onViewChange={handleAuthViewChange}
          onCloseComplete={handleCloseAuth}
          homepageShellRef={homepageShellRef}
        />
      )}
    </div>
  )
}

export default App
