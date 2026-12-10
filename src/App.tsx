import { useCallback, useEffect, useRef, useState } from 'react'
import { AboutUsSection } from './components/AboutUsSection'
import { AdminEnquiriesPanel } from './components/AdminEnquiriesPanel'
import { AuthExperience, type AuthView } from './components/AuthExperience'
import { ContactUsSection } from './components/ContactUsSection'
import { DarkSectionsParticlesCanvas } from './components/DarkSectionsParticlesCanvas'
import { EnquiryModal } from './components/EnquiryModal'
import { HeroSection } from './components/HeroSection'
import { Navbar } from './components/Navbar'
import { OurServicesSection } from './components/OurServicesSection'
import { ServiceDetailPage } from './components/ServiceDetailPage'
import { WorkWithUsSection } from './components/WorkWithUsSection'
import { getServiceByPath, type ServiceSlug } from './data/servicesData'
import { useViewportAndMotion } from './hooks/useViewportAndMotion'

type ActiveSection = 'home' | 'services' | 'work' | 'about' | 'contact'

function getAuthFromHash(): AuthView | null {
  if (typeof window === 'undefined') return null
  if (window.location.hash === '#login') return 'login'
  if (window.location.hash === '#signup') return 'signup'
  return null
}

function normalizePathname(path: string): string {
  const trimmed = path.replace(/\/+$/, '')
  return trimmed || '/'
}

export function App() {
  const { tier, prefersReducedMotion } = useViewportAndMotion()
  const [pathname, setPathname] = useState<string>(() =>
    typeof window !== 'undefined' ? normalizePathname(window.location.pathname) : '/'
  )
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
  const [enquiryModal, setEnquiryModal] = useState<{
    open: boolean
    serviceSlug: ServiceSlug | null
  }>({
    open: false,
    serviceSlug: null,
  })
  const homepageShellRef = useRef<HTMLDivElement>(null)
  const lastTriggerRef = useRef<HTMLElement | null>(null)

  const activeService = getServiceByPath(pathname)
  const isAdminRoute = pathname === '/admin'
  const isHomeRoute = !activeService && !isAdminRoute

  // Keep document title synchronized with current route
  useEffect(() => {
    if (activeService) {
      document.title = `${activeService.title} — LELANIT`
    } else if (isAdminRoute) {
      document.title = 'Project Enquiries Admin — LELANIT'
    } else {
      document.title = 'LELANIT — Ideas Into Impact'
    }
  }, [activeService, isAdminRoute])

  const navigateWithTransition = useCallback(
    (nextPath: string, targetHash?: string) => {
      const normalized = normalizePathname(nextPath)
      const fullUrl = targetHash ? `${normalized}${targetHash}` : normalized

      const applyNav = () => {
        if (window.location.pathname + window.location.hash !== fullUrl) {
          window.history.pushState(null, '', fullUrl)
        }
        setPathname(normalized)
      }

      const scrollAfterNav = () => {
        requestAnimationFrame(() => {
          if (targetHash && targetHash !== '#top') {
            const targetEl = document.getElementById(targetHash.slice(1))
            if (targetEl) {
              targetEl.scrollIntoView({
                behavior: prefersReducedMotion ? 'auto' : 'smooth',
              })
              return
            }
          }
          window.scrollTo({ top: 0, behavior: 'auto' })
        })
      }

      const docWithTransition = document as Document & {
        startViewTransition?: (cb: () => void) => { finished: Promise<void> }
      }

      if (!prefersReducedMotion && typeof docWithTransition.startViewTransition === 'function') {
        const transition = docWithTransition.startViewTransition(() => {
          applyNav()
        })
        void transition.finished.then(scrollAfterNav)
      } else {
        applyNav()
        scrollAfterNav()
      }
    },
    [prefersReducedMotion]
  )

  const handleSelectService = useCallback(
    (slug: ServiceSlug) => {
      navigateWithTransition(`/services/${slug}`)
    },
    [navigateWithTransition]
  )

  const handleNavigateHomeSection = useCallback(
    (sectionHash: string) => {
      navigateWithTransition('/', sectionHash)
    },
    [navigateWithTransition]
  )

  const handleOpenEnquiry = useCallback((serviceSlug?: ServiceSlug | null) => {
    setEnquiryModal({
      open: true,
      serviceSlug: serviceSlug ?? null,
    })
  }, [])

  const handleCloseEnquiry = useCallback(() => {
    setEnquiryModal((prev) => ({ ...prev, open: false }))
  }, [])

  const handleReturnHomeFromEnquiry = useCallback(() => {
    setEnquiryModal({ open: false, serviceSlug: null })
    if (!isHomeRoute) {
      navigateWithTransition('/', '#top')
    } else {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      })
    }
  }, [isHomeRoute, navigateWithTransition, prefersReducedMotion])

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

  // Support browser back/forward navigation between homepage, /services/*, /admin, and #login / #signup
  useEffect(() => {
    const syncWithLocation = () => {
      setPathname(normalizePathname(window.location.pathname))
      setAuthView(getAuthFromHash())
    }
    window.addEventListener('popstate', syncWithLocation)
    window.addEventListener('hashchange', syncWithLocation)
    return () => {
      window.removeEventListener('popstate', syncWithLocation)
      window.removeEventListener('hashchange', syncWithLocation)
    }
  }, [])

  useEffect(() => {
    if (!isHomeRoute) return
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
    window.addEventListener('scrollend', scheduleUpdate, { passive: true })
    window.addEventListener('resize', scheduleUpdate, { passive: true })
    window.addEventListener('hashchange', updateFromScroll)

    return () => {
      if (rafId) cancelAnimationFrame(rafId)
      window.removeEventListener('scroll', scheduleUpdate)
      window.removeEventListener('scrollend', scheduleUpdate)
      window.removeEventListener('resize', scheduleUpdate)
      window.removeEventListener('hashchange', updateFromScroll)
    }
  }, [isHomeRoute])

  return (
    <div className={isHomeRoute ? 'min-h-dvh bg-[#fafafc] text-neutral-950' : 'min-h-dvh bg-[#07070a] text-white'}>
      <div
        ref={homepageShellRef}
        inert={authView !== null}
        aria-hidden={authView !== null}
        className="origin-center"
      >
        <Navbar
          activeSection={isHomeRoute ? scrollState.activeSection : activeService ? 'services' : 'home'}
          darkSurface={isHomeRoute ? scrollState.darkSurface : true}
          logoTransferProgress={isHomeRoute ? scrollState.logoTransferProgress : 0}
          currentPath={pathname}
          onOpenAuth={handleOpenAuth}
          onNavigateHomeSection={handleNavigateHomeSection}
        />
        <main>
          {activeService ? (
            <ServiceDetailPage
              service={activeService}
              tier={tier}
              prefersReducedMotion={prefersReducedMotion}
              onNavigateHomeServices={() => handleNavigateHomeSection('#services')}
              onSelectService={handleSelectService}
              onOpenEnquiry={(slug) => handleOpenEnquiry(slug)}
            />
          ) : isAdminRoute ? (
            <AdminEnquiriesPanel
              onBackHome={() => navigateWithTransition('/', '#top')}
            />
          ) : (
            <>
              <HeroSection />
              <div className="relative bg-[#07070a]">
                <DarkSectionsParticlesCanvas
                  tier={tier}
                  prefersReducedMotion={prefersReducedMotion}
                />
                <OurServicesSection onSelectService={handleSelectService} />
                <WorkWithUsSection
                  logoTransferProgress={scrollState.logoTransferProgress}
                  onOpenEnquiry={() => handleOpenEnquiry(null)}
                />
                <AboutUsSection />
                <ContactUsSection />
              </div>
            </>
          )}
        </main>
      </div>

      <EnquiryModal
        open={enquiryModal.open}
        initialServiceSlug={enquiryModal.serviceSlug}
        onClose={handleCloseEnquiry}
        onReturnHome={handleReturnHomeFromEnquiry}
      />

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
