import { useCallback, useEffect, useId, useRef, useState } from 'react'
import gsap from 'gsap'
import { AlertCircle, ArrowLeft, ArrowRight, CheckCircle2, Eye, EyeOff } from 'lucide-react'
import { useViewportAndMotion } from '../hooks/useViewportAndMotion'
import { LelanitLogo } from './LelanitLogo'
import { ParticleCubeCanvas } from './ParticleCubeCanvas'

export type AuthView = 'login' | 'signup'

interface AuthExperienceProps {
  view: AuthView
  onViewChange: (view: AuthView) => void
  onCloseComplete: () => void
  homepageShellRef: React.RefObject<HTMLDivElement | null>
}

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-[18px] w-[18px] shrink-0" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M12 10.2v3.9h5.5c-.24 1.26-.96 2.33-2.04 3.04l3.3 2.56c1.92-1.77 3.04-4.38 3.04-7.48 0-.72-.06-1.42-.18-2.02H12z"
      />
      <path
        fill="#4285F4"
        d="M12 22c2.7 0 4.97-.9 6.63-2.43l-3.3-2.56c-.91.61-2.08.98-3.33.98-2.56 0-4.73-1.73-5.51-4.05H3.08v2.64A9.99 9.99 0 0 0 12 22z"
      />
      <path
        fill="#FBBC05"
        d="M6.49 13.94A5.98 5.98 0 0 1 6.18 12c0-.67.12-1.33.31-1.94V7.42H3.08A9.99 9.99 0 0 0 2 12c0 1.61.39 3.13 1.08 4.58l3.41-2.64z"
      />
      <path
        fill="#34A853"
        d="M12 6.01c1.47 0 2.79.51 3.83 1.5l2.87-2.87C16.96 3.01 14.7 2 12 2A9.99 9.99 0 0 0 3.08 7.42l3.41 2.64c.78-2.32 2.95-4.05 5.51-4.05z"
      />
    </svg>
  )
}

function XBrandIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className="h-[16px] w-[16px] shrink-0"
      aria-hidden="true"
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  )
}

export function AuthExperience({
  view,
  onViewChange,
  onCloseComplete,
  homepageShellRef,
}: AuthExperienceProps) {
  const { tier, prefersReducedMotion } = useViewportAndMotion()
  const [isExiting, setIsExiting] = useState(false)

  // Login form state
  const [loginEmail, setLoginEmail] = useState('')
  const [loginEmailTouched, setLoginEmailTouched] = useState(false)
  const [loginEmailError, setLoginEmailError] = useState('')

  // Sign-up form state
  const [fullName, setFullName] = useState('')
  const [signupEmail, setSignupEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [signupErrors, setSignupErrors] = useState<{
    fullName?: string
    email?: string
    password?: string
    confirmPassword?: string
  }>({})
  const [signupTouched, setSignupTouched] = useState<Record<string, boolean>>({})

  // Honest provider / submission notice (no fake auth)
  const [statusMessage, setStatusMessage] = useState<string | null>(null)

  const overlayRef = useRef<HTMLDivElement>(null)
  const backdropRef = useRef<HTMLDivElement>(null)
  const topBarRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const innerContentRef = useRef<HTMLDivElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const gatherProgressRef = useRef(0)

  const loginEmailRef = useRef<HTMLInputElement>(null)
  const fullNameRef = useRef<HTMLInputElement>(null)
  const signupEmailRef = useRef<HTMLInputElement>(null)
  const passwordRef = useRef<HTMLInputElement>(null)
  const confirmPasswordRef = useRef<HTMLInputElement>(null)

  const headingId = useId()
  const loginEmailId = useId()
  const loginEmailErrId = useId()
  const fullNameId = useId()
  const fullNameErrId = useId()
  const signupEmailId = useId()
  const signupEmailErrId = useId()
  const passwordId = useId()
  const passwordErrId = useId()
  const confirmPasswordId = useId()
  const confirmPasswordErrId = useId()

  // Lock background scroll while auth overlay is active
  useEffect(() => {
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prevOverflow
    }
  }, [])

  // Cinematic enter animation: particles gather inward -> homepage fades -> glass panel materializes
  useEffect(() => {
    const homepage = homepageShellRef.current
    const backdrop = backdropRef.current
    const topBar = topBarRef.current
    const panel = panelRef.current
    if (!backdrop || !panel || !topBar) return

    if (prefersReducedMotion) {
      gatherProgressRef.current = 1
      if (homepage) gsap.set(homepage, { opacity: 0 })
      gsap.set([backdrop, topBar, panel], { opacity: 1, scale: 1, y: 0 })
      headingRef.current?.focus()
      return
    }

    gatherProgressRef.current = 0
    const gatherState = { progress: 0 }

    const ctx = gsap.context(() => {
      gsap.set(backdrop, { opacity: 0 })
      gsap.set(topBar, { opacity: 0, y: -8 })
      gsap.set(panel, { opacity: 0, scale: 0.94, y: 20 })

      const tl = gsap.timeline({
        onComplete: () => {
          headingRef.current?.focus()
        },
      })

      if (homepage) {
        tl.to(
          homepage,
          {
            opacity: 0,
            scale: 0.985,
            duration: 0.52,
            ease: 'power2.inOut',
          },
          0
        )
      }

      tl.to(
        backdrop,
        {
          opacity: 1,
          duration: 0.55,
          ease: 'power2.out',
        },
        0
      )

      tl.to(
        gatherState,
        {
          progress: 1,
          duration: 0.95,
          ease: 'power3.out',
          onUpdate: () => {
            gatherProgressRef.current = gatherState.progress
          },
        },
        0
      )

      tl.to(
        panel,
        {
          opacity: 1,
          scale: 1,
          y: 0,
          duration: 0.55,
          ease: 'power3.out',
        },
        0.46
      )

      tl.to(
        topBar,
        {
          opacity: 1,
          y: 0,
          duration: 0.42,
          ease: 'power2.out',
        },
        0.58
      )
    }, overlayRef)

    return () => {
      ctx.revert()
      if (homepage) {
        gsap.set(homepage, { opacity: 1, scale: 1, clearProps: 'transform,opacity' })
      }
    }
  }, [prefersReducedMotion, homepageShellRef])

  // Reverse exit transition: panel dissolves -> particles disperse -> homepage restores
  const handleExit = useCallback(() => {
    if (isExiting) return
    setIsExiting(true)

    const homepage = homepageShellRef.current
    const backdrop = backdropRef.current
    const topBar = topBarRef.current
    const panel = panelRef.current

    if (prefersReducedMotion || !backdrop || !panel || !topBar) {
      if (homepage) {
        gsap.set(homepage, { opacity: 1, scale: 1, clearProps: 'transform,opacity' })
      }
      onCloseComplete()
      return
    }

    const gatherState = { progress: gatherProgressRef.current }
    const exitTl = gsap.timeline({
      onComplete: () => {
        if (homepage) {
          gsap.set(homepage, { opacity: 1, scale: 1, clearProps: 'transform,opacity' })
        }
        onCloseComplete()
      },
    })

    exitTl
      .to([panel, topBar], {
        opacity: 0,
        scale: 0.95,
        y: 12,
        duration: 0.3,
        ease: 'power2.in',
      })
      .to(
        gatherState,
        {
          progress: 0,
          duration: 0.55,
          ease: 'power2.inOut',
          onUpdate: () => {
            gatherProgressRef.current = gatherState.progress
          },
        },
        0.05
      )
      .to(
        backdrop,
        {
          opacity: 0,
          duration: 0.45,
          ease: 'power2.inOut',
        },
        0.15
      )

    if (homepage) {
      exitTl.to(
        homepage,
        {
          opacity: 1,
          scale: 1,
          duration: 0.48,
          ease: 'power2.out',
        },
        0.2
      )
    }
  }, [isExiting, homepageShellRef, prefersReducedMotion, onCloseComplete])

  // Close on Escape
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleExit()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [handleExit])

  // Smooth transition between Login and Sign Up inside the same glass panel
  const switchView = (nextView: AuthView) => {
    if (nextView === view || isExiting) return
    setStatusMessage(null)

    const inner = innerContentRef.current
    if (prefersReducedMotion || !inner) {
      onViewChange(nextView)
      requestAnimationFrame(() => headingRef.current?.focus())
      return
    }

    gsap.to(inner, {
      opacity: 0,
      y: -8,
      duration: 0.16,
      ease: 'power2.in',
      onComplete: () => {
        onViewChange(nextView)
        requestAnimationFrame(() => {
          gsap.fromTo(
            inner,
            { opacity: 0, y: 10 },
            {
              opacity: 1,
              y: 0,
              duration: 0.28,
              ease: 'power3.out',
              onComplete: () => headingRef.current?.focus(),
            }
          )
        })
      },
    })
  }

  // Validation helpers
  const validateLoginEmail = (val: string) => {
    if (!val.trim()) return 'Please enter your email address.'
    if (!isValidEmail(val)) return 'Please enter a valid email address.'
    return ''
  }

  const validateSignupField = (
    field: 'fullName' | 'email' | 'password' | 'confirmPassword',
    values = { fullName, email: signupEmail, password, confirmPassword }
  ) => {
    if (field === 'fullName') {
      return values.fullName.trim().length < 2
        ? 'Please enter your full name.'
        : undefined
    }
    if (field === 'email') {
      if (!values.email.trim()) return 'Please enter your email address.'
      if (!isValidEmail(values.email)) return 'Please enter a valid email address.'
      return undefined
    }
    if (field === 'password') {
      if (!values.password) return 'Please create a password.'
      if (values.password.length < 8) return 'Use at least 8 characters.'
      return undefined
    }
    if (!values.confirmPassword) return 'Please confirm your password.'
    if (values.confirmPassword !== values.password) return 'Passwords do not match.'
    return undefined
  }

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setLoginEmailTouched(true)
    const err = validateLoginEmail(loginEmail)
    setLoginEmailError(err)
    if (err) {
      setStatusMessage(null)
      loginEmailRef.current?.focus()
      return
    }
    setStatusMessage(
      'Email input validated. Sign-in authentication will connect once backend auth is configured.'
    )
  }

  const handleSignupSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const nextErrors = {
      fullName: validateSignupField('fullName'),
      email: validateSignupField('email'),
      password: validateSignupField('password'),
      confirmPassword: validateSignupField('confirmPassword'),
    }
    setSignupTouched({
      fullName: true,
      email: true,
      password: true,
      confirmPassword: true,
    })
    setSignupErrors(nextErrors)

    if (nextErrors.fullName) {
      setStatusMessage(null)
      fullNameRef.current?.focus()
      return
    }
    if (nextErrors.email) {
      setStatusMessage(null)
      signupEmailRef.current?.focus()
      return
    }
    if (nextErrors.password) {
      setStatusMessage(null)
      passwordRef.current?.focus()
      return
    }
    if (nextErrors.confirmPassword) {
      setStatusMessage(null)
      confirmPasswordRef.current?.focus()
      return
    }

    setStatusMessage(
      'Details validated. Account registration will connect once backend authentication is configured.'
    )
  }

  const handleProviderNotice = (provider: 'Google' | 'X') => {
    setStatusMessage(
      `${provider} sign-in is prepared for OAuth provider configuration.`
    )
  }

  return (
    <div
      ref={overlayRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby={headingId}
      className="fixed inset-0 z-[70] overflow-y-auto overflow-x-hidden"
    >
      {/* Full-screen dark particle backdrop */}
      <div
        ref={backdropRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[#06060b]"
      >
        <div className="auth-ambient-glow absolute inset-0" />
        <div className="hero-tech-grid absolute inset-0 opacity-45" />
        <div className="hero-noise-grain absolute inset-0" />
        <ParticleCubeCanvas
          mode="auth"
          tier={tier}
          prefersReducedMotion={prefersReducedMotion}
          gatherProgressRef={gatherProgressRef}
        />
      </div>

      {/* Subtle return-to-home navigation */}
      <div
        ref={topBarRef}
        className="pointer-events-none relative z-20 mx-auto flex max-w-7xl items-center justify-between px-5 pt-5 sm:px-8 sm:pt-6 lg:px-10"
      >
        <button
          type="button"
          onClick={handleExit}
          disabled={isExiting}
          className="glass-surface-dark pointer-events-auto inline-flex items-center gap-2 rounded-full px-4 py-2 text-[13px] font-medium text-zinc-200 transition-[background-color,border-color,color,transform] duration-200 hover:border-white/25 hover:bg-white/12 hover:text-white active:scale-[0.97]"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />
          <span>Back to Home</span>
        </button>

        <div className="pointer-events-auto opacity-85">
          <LelanitLogo className="h-[18px] w-auto text-white sm:h-[20px]" />
        </div>
      </div>

      {/* Centered vertically-proportioned glass panel */}
      <div className="relative z-10 flex min-h-[calc(100dvh-4.75rem)] items-center justify-center px-4 py-8 sm:px-6 sm:py-10">
        <div
          ref={panelRef}
          className="auth-glass-panel relative w-full max-w-[408px] rounded-[30px] px-6 py-7 text-white sm:px-8 sm:py-8"
        >
          <div ref={innerContentRef}>
            {view === 'login' ? (
              <div>
                <h1
                  ref={headingRef}
                  id={headingId}
                  tabIndex={-1}
                  className="font-display text-[1.65rem] font-bold leading-[1.08] tracking-[-0.03em] text-white outline-none sm:text-[1.85rem]"
                >
                  WELCOME BACK
                </h1>
                <p className="mt-1.5 text-[14px] text-zinc-300/85">
                  Sign in to your LELANIT account.
                </p>

                <form method="POST" noValidate onSubmit={handleLoginSubmit} className="mt-6">
                  <div>
                    <label
                      htmlFor={loginEmailId}
                      className="mb-2 block text-[12px] font-medium tracking-[0.04em] text-zinc-300"
                    >
                      Email
                    </label>
                    <div
                      className={[
                        'flex min-h-[48px] items-center rounded-full border bg-white/[0.06] pl-4 pr-1.5 transition-[border-color,background-color,box-shadow] duration-200 focus-within:bg-white/[0.09]',
                        loginEmailError
                          ? 'border-rose-400/75 focus-within:ring-2 focus-within:ring-rose-400/25'
                          : 'border-white/[0.15] focus-within:border-violet-400/75 focus-within:ring-2 focus-within:ring-violet-500/25',
                      ].join(' ')}
                    >
                      <input
                        ref={loginEmailRef}
                        id={loginEmailId}
                        name="email"
                        type="email"
                        autoComplete="email"
                        autoCorrect="off"
                        autoCapitalize="none"
                        spellCheck={false}
                        enterKeyHint="go"
                        required
                        aria-invalid={loginEmailError ? 'true' : undefined}
                        aria-describedby={loginEmailError ? loginEmailErrId : undefined}
                        placeholder="Enter your email address."
                        value={loginEmail}
                        onChange={(e) => {
                          const next = e.target.value
                          setLoginEmail(next)
                          if (loginEmailError) {
                            setLoginEmailError(validateLoginEmail(next))
                          }
                        }}
                        onBlur={() => {
                          if (loginEmail.trim() || loginEmailTouched) {
                            setLoginEmailTouched(true)
                            setLoginEmailError(validateLoginEmail(loginEmail))
                          }
                        }}
                        className="w-full min-w-0 bg-transparent text-[16px] text-white placeholder:text-zinc-400/80 focus:outline-none sm:text-[14.5px]"
                      />
                      <button
                        type="submit"
                        aria-label="Continue with email"
                        className="ml-2 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-neutral-950 transition-[background-color,color,transform] duration-200 hover:bg-violet-400 hover:text-white active:scale-95"
                      >
                        <ArrowRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                      </button>
                    </div>
                    {loginEmailError && (
                      <p
                        id={loginEmailErrId}
                        className="mt-2 flex items-center gap-1.5 text-[12.5px] text-rose-300"
                      >
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{loginEmailError}</span>
                      </p>
                    )}
                  </div>
                </form>

                {/* OR divider */}
                <div className="my-6 flex items-center gap-3">
                  <span className="h-px flex-1 bg-white/[0.12]" />
                  <span className="text-[11px] font-semibold tracking-[0.16em] text-zinc-400">
                    OR
                  </span>
                  <span className="h-px flex-1 bg-white/[0.12]" />
                </div>

                {/* Alternative sign-in providers */}
                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={() => handleProviderNotice('Google')}
                    className="flex min-h-[46px] w-full items-center justify-center gap-2.5 rounded-full border border-white/[0.14] bg-white/[0.06] px-4 py-2.5 text-[14px] font-medium text-white transition-[background-color,border-color,transform] duration-200 hover:border-white/30 hover:bg-white/[0.12] active:scale-[0.985]"
                  >
                    <GoogleIcon />
                    <span>Continue with Google</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleProviderNotice('X')}
                    className="flex min-h-[46px] w-full items-center justify-center gap-2.5 rounded-full border border-white/[0.14] bg-white/[0.06] px-4 py-2.5 text-[14px] font-medium text-white transition-[background-color,border-color,transform] duration-200 hover:border-white/30 hover:bg-white/[0.12] active:scale-[0.985]"
                  >
                    <XBrandIcon />
                    <span>Continue with X</span>
                  </button>
                </div>

                {statusMessage && (
                  <p
                    role="status"
                    aria-live="polite"
                    className="mt-4 flex items-start gap-2 rounded-2xl border border-blue-400/25 bg-blue-500/10 px-3.5 py-2.5 text-[12.5px] leading-[1.45] text-blue-100"
                  >
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-300" aria-hidden="true" />
                    <span>{statusMessage}</span>
                  </p>
                )}

                <p className="mt-6 text-center text-[13.5px] text-zinc-300/85">
                  Don&apos;t have an account?{' '}
                  <button
                    type="button"
                    onClick={() => switchView('signup')}
                    className="font-semibold text-white underline decoration-violet-400/70 underline-offset-4 transition-colors duration-200 hover:text-violet-300"
                  >
                    Sign up
                  </button>
                </p>
              </div>
            ) : (
              <div>
                <h1
                  ref={headingRef}
                  id={headingId}
                  tabIndex={-1}
                  className="font-display text-[1.55rem] font-bold leading-[1.08] tracking-[-0.03em] text-white outline-none sm:text-[1.75rem]"
                >
                  CREATE YOUR ACCOUNT
                </h1>
                <p className="mt-1.5 text-[14px] text-zinc-300/85">
                  Join LELANIT and start bringing your ideas to life.
                </p>

                <form
                  method="POST"
                  noValidate
                  onSubmit={handleSignupSubmit}
                  className="mt-5 space-y-3.5"
                >
                  {/* Full Name */}
                  <div>
                    <label
                      htmlFor={fullNameId}
                      className="mb-1.5 block text-[12px] font-medium tracking-[0.04em] text-zinc-300"
                    >
                      Full Name
                    </label>
                    <input
                      ref={fullNameRef}
                      id={fullNameId}
                      name="fullName"
                      type="text"
                      autoComplete="name"
                      enterKeyHint="next"
                      required
                      aria-invalid={signupErrors.fullName ? 'true' : undefined}
                      aria-describedby={signupErrors.fullName ? fullNameErrId : undefined}
                      placeholder="Enter your full name"
                      value={fullName}
                      onChange={(e) => {
                        const next = e.target.value
                        setFullName(next)
                        if (signupErrors.fullName) {
                          setSignupErrors((prev) => ({
                            ...prev,
                            fullName: validateSignupField('fullName', {
                              fullName: next,
                              email: signupEmail,
                              password,
                              confirmPassword,
                            }),
                          }))
                        }
                      }}
                      onBlur={() => {
                        if (fullName || signupTouched.fullName) {
                          setSignupTouched((p) => ({ ...p, fullName: true }))
                          setSignupErrors((p) => ({
                            ...p,
                            fullName: validateSignupField('fullName'),
                          }))
                        }
                      }}
                      className={[
                        'min-h-[46px] w-full rounded-2xl border bg-white/[0.06] px-4 text-[16px] text-white placeholder:text-zinc-400/80 transition-[border-color,background-color,box-shadow] duration-200 focus:bg-white/[0.09] focus:outline-none sm:text-[14px]',
                        signupErrors.fullName
                          ? 'border-rose-400/75 focus:ring-2 focus:ring-rose-400/25'
                          : 'border-white/[0.15] focus:border-violet-400/75 focus:ring-2 focus:ring-violet-500/25',
                      ].join(' ')}
                    />
                    {signupErrors.fullName && (
                      <p
                        id={fullNameErrId}
                        className="mt-1.5 flex items-center gap-1.5 text-[12px] text-rose-300"
                      >
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{signupErrors.fullName}</span>
                      </p>
                    )}
                  </div>

                  {/* Email Address */}
                  <div>
                    <label
                      htmlFor={signupEmailId}
                      className="mb-1.5 block text-[12px] font-medium tracking-[0.04em] text-zinc-300"
                    >
                      Email Address
                    </label>
                    <input
                      ref={signupEmailRef}
                      id={signupEmailId}
                      name="email"
                      type="email"
                      autoComplete="email"
                      autoCorrect="off"
                      autoCapitalize="none"
                      spellCheck={false}
                      enterKeyHint="next"
                      required
                      aria-invalid={signupErrors.email ? 'true' : undefined}
                      aria-describedby={signupErrors.email ? signupEmailErrId : undefined}
                      placeholder="Enter your email address"
                      value={signupEmail}
                      onChange={(e) => {
                        const next = e.target.value
                        setSignupEmail(next)
                        if (signupErrors.email) {
                          setSignupErrors((prev) => ({
                            ...prev,
                            email: validateSignupField('email', {
                              fullName,
                              email: next,
                              password,
                              confirmPassword,
                            }),
                          }))
                        }
                      }}
                      onBlur={() => {
                        if (signupEmail || signupTouched.email) {
                          setSignupTouched((p) => ({ ...p, email: true }))
                          setSignupErrors((p) => ({
                            ...p,
                            email: validateSignupField('email'),
                          }))
                        }
                      }}
                      className={[
                        'min-h-[46px] w-full rounded-2xl border bg-white/[0.06] px-4 text-[16px] text-white placeholder:text-zinc-400/80 transition-[border-color,background-color,box-shadow] duration-200 focus:bg-white/[0.09] focus:outline-none sm:text-[14px]',
                        signupErrors.email
                          ? 'border-rose-400/75 focus:ring-2 focus:ring-rose-400/25'
                          : 'border-white/[0.15] focus:border-violet-400/75 focus:ring-2 focus:ring-violet-500/25',
                      ].join(' ')}
                    />
                    {signupErrors.email && (
                      <p
                        id={signupEmailErrId}
                        className="mt-1.5 flex items-center gap-1.5 text-[12px] text-rose-300"
                      >
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{signupErrors.email}</span>
                      </p>
                    )}
                  </div>

                  {/* Password */}
                  <div>
                    <label
                      htmlFor={passwordId}
                      className="mb-1.5 block text-[12px] font-medium tracking-[0.04em] text-zinc-300"
                    >
                      Password
                    </label>
                    <div
                      className={[
                        'flex min-h-[46px] items-center rounded-2xl border bg-white/[0.06] pl-4 pr-2 transition-[border-color,background-color,box-shadow] duration-200 focus-within:bg-white/[0.09]',
                        signupErrors.password
                          ? 'border-rose-400/75 focus-within:ring-2 focus-within:ring-rose-400/25'
                          : 'border-white/[0.15] focus-within:border-violet-400/75 focus-within:ring-2 focus-within:ring-violet-500/25',
                      ].join(' ')}
                    >
                      <input
                        ref={passwordRef}
                        id={passwordId}
                        name="password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        enterKeyHint="next"
                        minLength={8}
                        required
                        aria-invalid={signupErrors.password ? 'true' : undefined}
                        aria-describedby={signupErrors.password ? passwordErrId : undefined}
                        placeholder="Create a password (8+ chars)"
                        value={password}
                        onChange={(e) => {
                          const next = e.target.value
                          setPassword(next)
                          if (signupErrors.password || signupErrors.confirmPassword) {
                            setSignupErrors((prev) => ({
                              ...prev,
                              password: prev.password
                                ? validateSignupField('password', {
                                    fullName,
                                    email: signupEmail,
                                    password: next,
                                    confirmPassword,
                                  })
                                : undefined,
                              confirmPassword: prev.confirmPassword
                                ? validateSignupField('confirmPassword', {
                                    fullName,
                                    email: signupEmail,
                                    password: next,
                                    confirmPassword,
                                  })
                                : undefined,
                            }))
                          }
                        }}
                        onBlur={() => {
                          if (password || signupTouched.password) {
                            setSignupTouched((p) => ({ ...p, password: true }))
                            setSignupErrors((p) => ({
                              ...p,
                              password: validateSignupField('password'),
                            }))
                          }
                        }}
                        className="w-full min-w-0 bg-transparent text-[16px] text-white placeholder:text-zinc-400/80 focus:outline-none sm:text-[14px]"
                      />
                      <button
                        type="button"
                        aria-pressed={showPassword}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        onClick={() => setShowPassword((p) => !p)}
                        className="ml-2 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-zinc-400 transition-colors duration-200 hover:bg-white/10 hover:text-white"
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <Eye className="h-4 w-4" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                    {signupErrors.password && (
                      <p
                        id={passwordErrId}
                        className="mt-1.5 flex items-center gap-1.5 text-[12px] text-rose-300"
                      >
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{signupErrors.password}</span>
                      </p>
                    )}
                  </div>

                  {/* Confirm Password */}
                  <div>
                    <label
                      htmlFor={confirmPasswordId}
                      className="mb-1.5 block text-[12px] font-medium tracking-[0.04em] text-zinc-300"
                    >
                      Confirm Password
                    </label>
                    <div
                      className={[
                        'flex min-h-[46px] items-center rounded-2xl border bg-white/[0.06] pl-4 pr-2 transition-[border-color,background-color,box-shadow] duration-200 focus-within:bg-white/[0.09]',
                        signupErrors.confirmPassword
                          ? 'border-rose-400/75 focus-within:ring-2 focus-within:ring-rose-400/25'
                          : 'border-white/[0.15] focus-within:border-violet-400/75 focus-within:ring-2 focus-within:ring-violet-500/25',
                      ].join(' ')}
                    >
                      <input
                        ref={confirmPasswordRef}
                        id={confirmPasswordId}
                        name="confirmPassword"
                        type={showConfirmPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        enterKeyHint="done"
                        required
                        aria-invalid={signupErrors.confirmPassword ? 'true' : undefined}
                        aria-describedby={
                          signupErrors.confirmPassword ? confirmPasswordErrId : undefined
                        }
                        placeholder="Confirm your password"
                        value={confirmPassword}
                        onChange={(e) => {
                          const next = e.target.value
                          setConfirmPassword(next)
                          if (signupErrors.confirmPassword) {
                            setSignupErrors((prev) => ({
                              ...prev,
                              confirmPassword: validateSignupField('confirmPassword', {
                                fullName,
                                email: signupEmail,
                                password,
                                confirmPassword: next,
                              }),
                            }))
                          }
                        }}
                        onBlur={() => {
                          if (confirmPassword || signupTouched.confirmPassword) {
                            setSignupTouched((p) => ({ ...p, confirmPassword: true }))
                            setSignupErrors((p) => ({
                              ...p,
                              confirmPassword: validateSignupField('confirmPassword'),
                            }))
                          }
                        }}
                        className="w-full min-w-0 bg-transparent text-[16px] text-white placeholder:text-zinc-400/80 focus:outline-none sm:text-[14px]"
                      />
                      <button
                        type="button"
                        aria-pressed={showConfirmPassword}
                        aria-label={
                          showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'
                        }
                        onClick={() => setShowConfirmPassword((p) => !p)}
                        className="ml-2 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-zinc-400 transition-colors duration-200 hover:bg-white/10 hover:text-white"
                      >
                        {showConfirmPassword ? (
                          <EyeOff className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <Eye className="h-4 w-4" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                    {signupErrors.confirmPassword && (
                      <p
                        id={confirmPasswordErrId}
                        className="mt-1.5 flex items-center gap-1.5 text-[12px] text-rose-300"
                      >
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{signupErrors.confirmPassword}</span>
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="mt-2 min-h-[48px] w-full rounded-full bg-white px-5 py-3 text-[13px] font-semibold uppercase tracking-[0.12em] text-neutral-950 shadow-[0_12px_28px_-10px_rgba(255,255,255,0.35)] transition-[background-color,color,box-shadow,transform] duration-200 hover:bg-violet-400 hover:text-white hover:shadow-[0_14px_34px_-10px_rgba(124,58,237,0.5)] active:scale-[0.985]"
                  >
                    CREATE ACCOUNT
                  </button>
                </form>

                {statusMessage && (
                  <p
                    role="status"
                    aria-live="polite"
                    className="mt-4 flex items-start gap-2 rounded-2xl border border-blue-400/25 bg-blue-500/10 px-3.5 py-2.5 text-[12.5px] leading-[1.45] text-blue-100"
                  >
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-300" aria-hidden="true" />
                    <span>{statusMessage}</span>
                  </p>
                )}

                <p className="mt-5 text-center text-[13.5px] text-zinc-300/85">
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={() => switchView('login')}
                    className="font-semibold text-white underline decoration-violet-400/70 underline-offset-4 transition-colors duration-200 hover:text-violet-300"
                  >
                    Log in
                  </button>
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
