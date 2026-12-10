import { useEffect, useId, useRef, useState } from 'react'
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Loader2,
  X,
} from 'lucide-react'
import { SERVICES_DATA, type ServiceSlug } from '../data/servicesData'
import { submitEnquiry } from '../services/enquiryApi'
import { LelanitLogo } from './LelanitLogo'

interface EnquiryModalProps {
  open: boolean
  initialServiceSlug: ServiceSlug | null
  onClose: () => void
  onReturnHome: () => void
}

interface FieldErrors {
  fullName?: string
  contactNumber?: string
  email?: string
  serviceSlug?: string
  projectDescription?: string
}

const BUDGET_OPTIONS = [
  'Flexible / Not decided yet',
  'Under ₹1,00,000',
  '₹1,00,000 – ₹3,00,000',
  '₹3,00,000 – ₹7,50,000',
  '₹7,50,000+',
]

function validateField(
  field: keyof FieldErrors,
  values: {
    fullName: string
    contactNumber: string
    email: string
    serviceSlug: string
    projectDescription: string
  }
): string | undefined {
  if (field === 'fullName') {
    if (!values.fullName.trim()) return 'Please enter your full name.'
    if (values.fullName.trim().length < 2) return 'Name must be at least 2 characters.'
    return undefined
  }
  if (field === 'contactNumber') {
    const digits = values.contactNumber.replace(/\D/g, '')
    if (!values.contactNumber.trim()) return 'Please enter a contact number.'
    if (digits.length < 7 || digits.length > 18) {
      return 'Enter a valid phone number (7–18 digits).'
    }
    return undefined
  }
  if (field === 'email') {
    if (!values.email.trim()) return 'Please enter your email address.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
      return 'Enter an email address in the format name@example.com.'
    }
    return undefined
  }
  if (field === 'serviceSlug') {
    if (!values.serviceSlug) return 'Please select a service.'
    return undefined
  }
  if (!values.projectDescription.trim()) {
    return 'Please share a brief overview of your project.'
  }
  if (values.projectDescription.trim().length < 12) {
    return 'Please add at least 12 characters so we understand your requirements.'
  }
  return undefined
}

/**
 * Central Work With Us enquiry modal shared across the homepage and all six service pages.
 * Uses native `<dialog>` top-layer semantics, after-interaction validation, and real backend confirmation.
 */
export function EnquiryModal({
  open,
  initialServiceSlug,
  onClose,
  onReturnHome,
}: EnquiryModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const openedAtRef = useRef<number>(0)

  const fullNameRef = useRef<HTMLInputElement>(null)
  const contactNumberRef = useRef<HTMLInputElement>(null)
  const emailRef = useRef<HTMLInputElement>(null)
  const serviceSelectRef = useRef<HTMLSelectElement>(null)
  const descriptionRef = useRef<HTMLTextAreaElement>(null)

  const [fullName, setFullName] = useState('')
  const [contactNumber, setContactNumber] = useState('')
  const [email, setEmail] = useState('')
  const [company, setCompany] = useState('')
  const [serviceOverride, setServiceOverride] = useState<ServiceSlug | null>(null)
  const [projectDescription, setProjectDescription] = useState('')
  const [estimatedBudget, setEstimatedBudget] = useState('')
  const [honeypot, setHoneypot] = useState('')

  const [touched, setTouched] = useState<Record<string, boolean>>({})
  const [errors, setErrors] = useState<FieldErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [submittedResult, setSubmittedResult] = useState<{
    id: string
    serviceTitle: string
  } | null>(null)

  const effectiveServiceSlug: ServiceSlug =
    serviceOverride ?? initialServiceSlug ?? SERVICES_DATA[0].slug

  const headingId = useId()
  const fullNameId = useId()
  const fullNameErrId = useId()
  const contactId = useId()
  const contactErrId = useId()
  const emailId = useId()
  const emailErrId = useId()
  const companyId = useId()
  const serviceId = useId()
  const serviceErrId = useId()
  const descriptionId = useId()
  const descriptionErrId = useId()
  const budgetId = useId()
  const honeypotId = useId()

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (open) {
      openedAtRef.current = Date.now()
      if (!dialog.open) {
        dialog.showModal()
      }
    } else if (dialog.open) {
      dialog.close()
    }
  }, [open])

  // Fallback click-outside light-dismiss when `closedby="any"` is unsupported (e.g. Safari)
  const pointerStartedOutsideRef = useRef(false)
  const isOutsideDialog = (e: React.PointerEvent<HTMLDialogElement>, dialog: HTMLDialogElement) => {
    const r = dialog.getBoundingClientRect()
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom
  }

  const handleDialogClose = () => {
    setServiceOverride(null)
    setSubmitError(null)
    if (submittedResult) {
      setFullName('')
      setContactNumber('')
      setEmail('')
      setCompany('')
      setProjectDescription('')
      setEstimatedBudget('')
      setTouched({})
      setErrors({})
      setSubmittedResult(null)
    }
    onClose()
  }

  const handleFieldChange = (field: keyof FieldErrors, nextValue: string) => {
    const values = {
      fullName: field === 'fullName' ? nextValue : fullName,
      contactNumber: field === 'contactNumber' ? nextValue : contactNumber,
      email: field === 'email' ? nextValue : email,
      serviceSlug: field === 'serviceSlug' ? nextValue : effectiveServiceSlug,
      projectDescription: field === 'projectDescription' ? nextValue : projectDescription,
    }
    if (errors[field]) {
      setErrors((prev) => ({
        ...prev,
        [field]: validateField(field, values),
      }))
    }
  }

  const handleFieldBlur = (field: keyof FieldErrors) => {
    setTouched((prev) => ({ ...prev, [field]: true }))
    const values = {
      fullName,
      contactNumber,
      email,
      serviceSlug: effectiveServiceSlug,
      projectDescription,
    }
    setErrors((prev) => ({
      ...prev,
      [field]: validateField(field, values),
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (isSubmitting) return

    setSubmitError(null)
    const values = {
      fullName,
      contactNumber,
      email,
      serviceSlug: effectiveServiceSlug,
      projectDescription,
    }

    const nextErrors: FieldErrors = {
      fullName: validateField('fullName', values),
      contactNumber: validateField('contactNumber', values),
      email: validateField('email', values),
      serviceSlug: validateField('serviceSlug', values),
      projectDescription: validateField('projectDescription', values),
    }

    setTouched({
      fullName: true,
      contactNumber: true,
      email: true,
      serviceSlug: true,
      projectDescription: true,
    })
    setErrors(nextErrors)

    if (nextErrors.fullName) {
      fullNameRef.current?.focus()
      return
    }
    if (nextErrors.contactNumber) {
      contactNumberRef.current?.focus()
      return
    }
    if (nextErrors.email) {
      emailRef.current?.focus()
      return
    }
    if (nextErrors.serviceSlug) {
      serviceSelectRef.current?.focus()
      return
    }
    if (nextErrors.projectDescription) {
      descriptionRef.current?.focus()
      return
    }

    setIsSubmitting(true)
    const result = await submitEnquiry({
      fullName,
      contactNumber,
      email,
      company,
      serviceSlug: effectiveServiceSlug,
      projectDescription,
      estimatedBudget,
      honeypot,
      elapsedMs: Date.now() - openedAtRef.current,
    })
    setIsSubmitting(false)

    if (!result.ok) {
      // Preserve all entered fields so the user can retry seamlessly
      setSubmitError(result.error)
      return
    }

    setSubmittedResult({
      id: result.id,
      serviceTitle: result.serviceTitle,
    })
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={headingId}
      onClose={handleDialogClose}
      onCancel={(e) => {
        if (isSubmitting) e.preventDefault()
      }}
      onPointerDown={(e) => {
        const dialog = dialogRef.current
        if (!dialog) return
        pointerStartedOutsideRef.current = isOutsideDialog(e, dialog)
      }}
      onPointerUp={(e) => {
        const dialog = dialogRef.current
        if (!dialog || isSubmitting) return
        if (pointerStartedOutsideRef.current && isOutsideDialog(e, dialog)) {
          dialog.close()
        }
      }}
      {...({ closedby: isSubmitting ? 'none' : 'any' } as Record<string, string>)}
      className="enquiry-dialog w-[min(94vw,640px)] overflow-visible"
    >
      <div className="auth-glass-panel enquiry-modal-panel relative max-h-[90dvh] overflow-y-auto rounded-[28px] px-5 py-6 text-white sm:px-8 sm:py-8">
        {/* Top bar */}
        <div className="flex items-center justify-between gap-4 border-b border-white/[0.1] pb-4">
          <div className="flex items-center gap-3">
            <LelanitLogo className="h-[17px] w-auto text-white" />
            <span className="hidden h-3.5 w-px bg-white/15 sm:inline-block" />
            <span className="hidden text-[10.5px] font-semibold uppercase tracking-[0.2em] text-violet-300 sm:inline">
              Project Enquiry
            </span>
          </div>

          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => dialogRef.current?.close()}
            aria-label="Close project enquiry form"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-zinc-200 transition-colors hover:border-white/30 hover:bg-white/15 hover:text-white disabled:opacity-50"
          >
            <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
          </button>
        </div>

        {submittedResult ? (
          /* SECTION 9: THANK-YOU CONFIRMATION SCREEN */
          <div className="py-8 text-center sm:py-10">
            <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full border border-emerald-400/35 bg-emerald-500/15 text-emerald-300 shadow-[0_0_36px_-8px_rgba(16,185,129,0.5)]">
              <CheckCircle2 className="h-7 w-7" strokeWidth={1.9} aria-hidden="true" />
            </div>

            <h1
              id={headingId}
              className="font-display mt-5 text-[clamp(1.65rem,3.4vw,2.25rem)] font-bold leading-[1.08] tracking-[-0.03em] text-white"
            >
              THANK YOU FOR REACHING OUT!
            </h1>

            <p className="mx-auto mt-3 max-w-md text-[15px] leading-[1.65] text-zinc-200">
              We appreciate your interest in working with LELANIT.
            </p>
            <p className="mx-auto mt-2 max-w-md text-[14px] leading-[1.65] text-zinc-400">
              Your enquiry has been received successfully. Our team will review your requirements
              and get back to you shortly.
            </p>

            <div className="mx-auto mt-6 inline-flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-white/12 bg-white/[0.04] px-4 py-2.5 text-[12.5px] text-zinc-300">
              <span className="font-semibold text-violet-300">{submittedResult.serviceTitle}</span>
              <span aria-hidden="true" className="text-zinc-500">
                ·
              </span>
              <span className="font-mono text-[11.5px] text-zinc-400">
                Ref: {submittedResult.id.slice(0, 8)}
              </span>
            </div>

            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  dialogRef.current?.close()
                  onReturnHome()
                }}
                className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-[12.5px] font-semibold uppercase tracking-[0.12em] text-neutral-950 shadow-[0_12px_28px_-10px_rgba(255,255,255,0.35)] transition-[background-color,color,transform] duration-200 hover:bg-violet-400 hover:text-white active:scale-[0.98]"
              >
                <span>Return to Homepage</span>
                <ArrowRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              </button>
            </div>
          </div>
        ) : (
          /* PROJECT ENQUIRY FORM */
          <div className="mt-5">
            <h1
              id={headingId}
              className="font-display text-[1.45rem] font-bold leading-[1.1] tracking-[-0.03em] text-white sm:text-[1.7rem]"
            >
              WORK WITH US
            </h1>
            <p className="mt-1.5 text-[13.5px] leading-[1.55] text-zinc-300/85">
              Share your project details below. Our team will review your brief and respond directly.
            </p>

            <form method="POST" noValidate onSubmit={handleSubmit} className="mt-5 space-y-4">
              {/* Honeypot field hidden from human visitors & assistive tech */}
              <div className="visually-hidden" aria-hidden="true">
                <label htmlFor={honeypotId}>Website</label>
                <input
                  id={honeypotId}
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {/* Full Name */}
                <div>
                  <label
                    htmlFor={fullNameId}
                    className="mb-1.5 block text-[11.5px] font-medium tracking-[0.04em] text-zinc-300"
                  >
                    Full Name <span aria-hidden="true" className="text-violet-300">*</span>
                  </label>
                  <input
                    ref={fullNameRef}
                    id={fullNameId}
                    name="fullName"
                    type="text"
                    autoComplete="name"
                    enterKeyHint="next"
                    required
                    autoFocus
                    aria-invalid={errors.fullName ? 'true' : 'false'}
                    aria-describedby={errors.fullName ? fullNameErrId : undefined}
                    placeholder="Your full name"
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value)
                      handleFieldChange('fullName', e.target.value)
                    }}
                    onBlur={() => {
                      if (fullName || touched.fullName) handleFieldBlur('fullName')
                    }}
                    className={[
                      'min-h-[46px] w-full rounded-xl border bg-white/[0.06] px-3.5 text-[16px] text-white placeholder:text-zinc-400/75 transition-[border-color,background-color,box-shadow] duration-200 focus:bg-white/[0.09] focus:outline-none sm:text-[14px]',
                      errors.fullName
                        ? 'border-rose-400/75 focus:ring-2 focus:ring-rose-400/25'
                        : 'border-white/[0.15] focus:border-violet-400/75 focus:ring-2 focus:ring-violet-500/25',
                    ].join(' ')}
                  />
                  {errors.fullName && (
                    <p
                      id={fullNameErrId}
                      className="mt-1.5 flex items-center gap-1.5 text-[12px] text-rose-300"
                    >
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{errors.fullName}</span>
                    </p>
                  )}
                </div>

                {/* Contact Number */}
                <div>
                  <label
                    htmlFor={contactId}
                    className="mb-1.5 block text-[11.5px] font-medium tracking-[0.04em] text-zinc-300"
                  >
                    Contact Number <span aria-hidden="true" className="text-violet-300">*</span>
                  </label>
                  <input
                    ref={contactNumberRef}
                    id={contactId}
                    name="contactNumber"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    enterKeyHint="next"
                    required
                    aria-invalid={errors.contactNumber ? 'true' : 'false'}
                    aria-describedby={errors.contactNumber ? contactErrId : undefined}
                    placeholder="+91 00000 00000"
                    value={contactNumber}
                    onChange={(e) => {
                      setContactNumber(e.target.value)
                      handleFieldChange('contactNumber', e.target.value)
                    }}
                    onBlur={() => {
                      if (contactNumber || touched.contactNumber) handleFieldBlur('contactNumber')
                    }}
                    className={[
                      'min-h-[46px] w-full rounded-xl border bg-white/[0.06] px-3.5 text-[16px] text-white placeholder:text-zinc-400/75 transition-[border-color,background-color,box-shadow] duration-200 focus:bg-white/[0.09] focus:outline-none sm:text-[14px]',
                      errors.contactNumber
                        ? 'border-rose-400/75 focus:ring-2 focus:ring-rose-400/25'
                        : 'border-white/[0.15] focus:border-violet-400/75 focus:ring-2 focus:ring-violet-500/25',
                    ].join(' ')}
                  />
                  {errors.contactNumber && (
                    <p
                      id={contactErrId}
                      className="mt-1.5 flex items-center gap-1.5 text-[12px] text-rose-300"
                    >
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{errors.contactNumber}</span>
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {/* Email Address */}
                <div>
                  <label
                    htmlFor={emailId}
                    className="mb-1.5 block text-[11.5px] font-medium tracking-[0.04em] text-zinc-300"
                  >
                    Email Address <span aria-hidden="true" className="text-violet-300">*</span>
                  </label>
                  <input
                    ref={emailRef}
                    id={emailId}
                    name="email"
                    type="email"
                    autoComplete="email"
                    autoCorrect="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    enterKeyHint="next"
                    required
                    aria-invalid={errors.email ? 'true' : 'false'}
                    aria-describedby={errors.email ? emailErrId : undefined}
                    placeholder="you@company.com"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value)
                      handleFieldChange('email', e.target.value)
                    }}
                    onBlur={() => {
                      if (email || touched.email) handleFieldBlur('email')
                    }}
                    className={[
                      'min-h-[46px] w-full rounded-xl border bg-white/[0.06] px-3.5 text-[16px] text-white placeholder:text-zinc-400/75 transition-[border-color,background-color,box-shadow] duration-200 focus:bg-white/[0.09] focus:outline-none sm:text-[14px]',
                      errors.email
                        ? 'border-rose-400/75 focus:ring-2 focus:ring-rose-400/25'
                        : 'border-white/[0.15] focus:border-violet-400/75 focus:ring-2 focus:ring-violet-500/25',
                    ].join(' ')}
                  />
                  {errors.email && (
                    <p
                      id={emailErrId}
                      className="mt-1.5 flex items-center gap-1.5 text-[12px] text-rose-300"
                    >
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{errors.email}</span>
                    </p>
                  )}
                </div>

                {/* Company / Organisation (Optional) */}
                <div>
                  <label
                    htmlFor={companyId}
                    className="mb-1.5 block text-[11.5px] font-medium tracking-[0.04em] text-zinc-300"
                  >
                    Company / Organisation{' '}
                    <span className="text-zinc-500">(Optional)</span>
                  </label>
                  <input
                    id={companyId}
                    name="company"
                    type="text"
                    autoComplete="organization"
                    enterKeyHint="next"
                    placeholder="Brand or organisation name"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    className="min-h-[46px] w-full rounded-xl border border-white/[0.15] bg-white/[0.06] px-3.5 text-[16px] text-white placeholder:text-zinc-400/75 transition-[border-color,background-color,box-shadow] duration-200 focus:border-violet-400/75 focus:bg-white/[0.09] focus:outline-none focus:ring-2 focus:ring-violet-500/25 sm:text-[14px]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {/* Type of Service (Auto-populated from service page, freely changeable) */}
                <div>
                  <label
                    htmlFor={serviceId}
                    className="mb-1.5 block text-[11.5px] font-medium tracking-[0.04em] text-zinc-300"
                  >
                    Type of Service <span aria-hidden="true" className="text-violet-300">*</span>
                  </label>
                  <div className="relative">
                    <select
                      ref={serviceSelectRef}
                      id={serviceId}
                      name="serviceSlug"
                      required
                      aria-invalid={errors.serviceSlug ? 'true' : 'false'}
                      aria-describedby={errors.serviceSlug ? serviceErrId : undefined}
                      value={effectiveServiceSlug}
                      onChange={(e) => {
                        const next = e.target.value as ServiceSlug
                        setServiceOverride(next)
                        handleFieldChange('serviceSlug', next)
                      }}
                      className="min-h-[46px] w-full appearance-none rounded-xl border border-white/[0.15] bg-[#161522] pl-3.5 pr-9 text-[16px] text-white transition-[border-color,box-shadow] duration-200 focus:border-violet-400/75 focus:outline-none focus:ring-2 focus:ring-violet-500/25 sm:text-[14px]"
                    >
                      {SERVICES_DATA.map((service) => (
                        <option key={service.slug} value={service.slug}>
                          {service.title}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400"
                      aria-hidden="true"
                    />
                  </div>
                  {errors.serviceSlug && (
                    <p
                      id={serviceErrId}
                      className="mt-1.5 flex items-center gap-1.5 text-[12px] text-rose-300"
                    >
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{errors.serviceSlug}</span>
                    </p>
                  )}
                </div>

                {/* Estimated Budget (Optional) */}
                <div>
                  <label
                    htmlFor={budgetId}
                    className="mb-1.5 block text-[11.5px] font-medium tracking-[0.04em] text-zinc-300"
                  >
                    Estimated Budget <span className="text-zinc-500">(Optional)</span>
                  </label>
                  <div className="relative">
                    <select
                      id={budgetId}
                      name="estimatedBudget"
                      value={estimatedBudget}
                      onChange={(e) => setEstimatedBudget(e.target.value)}
                      className="min-h-[46px] w-full appearance-none rounded-xl border border-white/[0.15] bg-[#161522] pl-3.5 pr-9 text-[16px] text-white transition-[border-color,box-shadow] duration-200 focus:border-violet-400/75 focus:outline-none focus:ring-2 focus:ring-violet-500/25 sm:text-[14px]"
                    >
                      <option value="">Select an estimated range</option>
                      {BUDGET_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400"
                      aria-hidden="true"
                    />
                  </div>
                </div>
              </div>

              {/* Project Description */}
              <div>
                <label
                  htmlFor={descriptionId}
                  className="mb-1.5 block text-[11.5px] font-medium tracking-[0.04em] text-zinc-300"
                >
                  Project Description <span aria-hidden="true" className="text-violet-300">*</span>
                </label>
                <textarea
                  ref={descriptionRef}
                  id={descriptionId}
                  name="projectDescription"
                  rows={4}
                  required
                  aria-invalid={errors.projectDescription ? 'true' : 'false'}
                  aria-describedby={errors.projectDescription ? descriptionErrId : undefined}
                  placeholder="Tell us about your event, campaign, timeline, or creative goals..."
                  value={projectDescription}
                  onChange={(e) => {
                    setProjectDescription(e.target.value)
                    handleFieldChange('projectDescription', e.target.value)
                  }}
                  onBlur={() => {
                    if (projectDescription || touched.projectDescription) {
                      handleFieldBlur('projectDescription')
                    }
                  }}
                  className={[
                    'w-full resize-y rounded-xl border bg-white/[0.06] px-3.5 py-3 text-[16px] leading-[1.55] text-white placeholder:text-zinc-400/75 transition-[border-color,background-color,box-shadow] duration-200 focus:bg-white/[0.09] focus:outline-none sm:text-[14px]',
                    errors.projectDescription
                      ? 'border-rose-400/75 focus:ring-2 focus:ring-rose-400/25'
                      : 'border-white/[0.15] focus:border-violet-400/75 focus:ring-2 focus:ring-violet-500/25',
                  ].join(' ')}
                />
                {errors.projectDescription && (
                  <p
                    id={descriptionErrId}
                    className="mt-1.5 flex items-center gap-1.5 text-[12px] text-rose-300"
                  >
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{errors.projectDescription}</span>
                  </p>
                )}
              </div>

              {submitError && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-2xl border border-rose-400/35 bg-rose-500/12 px-4 py-3 text-[13px] leading-[1.5] text-rose-200"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" aria-hidden="true" />
                  <span>{submitError}</span>
                </div>
              )}

              <div className="pt-1">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-white px-6 py-3 text-[12.5px] font-semibold uppercase tracking-[0.13em] text-neutral-950 shadow-[0_14px_32px_-12px_rgba(255,255,255,0.38)] transition-[background-color,color,box-shadow,transform] duration-200 hover:bg-violet-400 hover:text-white hover:shadow-[0_16px_36px_-10px_rgba(124,58,237,0.55)] active:scale-[0.985] disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      <span>Submitting Enquiry...</span>
                    </>
                  ) : (
                    <>
                      <span>Submit Project Enquiry</span>
                      <ArrowRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </dialog>
  )
}
