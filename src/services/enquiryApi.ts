import { getServiceBySlug, type ServiceSlug } from '../data/servicesData'

export interface EnquirySubmissionPayload {
  fullName: string
  contactNumber: string
  email: string
  company: string
  serviceSlug: ServiceSlug
  projectDescription: string
  estimatedBudget: string
  /** Honeypot field — must remain empty for human visitors */
  honeypot: string
  /** Elapsed milliseconds since opening the form for basic bot timing protection */
  elapsedMs: number
}

export type EnquirySubmissionResult =
  | { ok: true; id: string; createdAt: string; serviceTitle: string }
  | { ok: false; error: string }

const RECENT_SUBMIT_KEY = 'lelanit_recent_enquiry_ts'
const COOLDOWN_MS = 25_000

function getBackendConfig() {
  const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim().replace(/\/+$/, '') ?? ''
  const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() ?? ''
  const customEndpoint = (import.meta.env.VITE_ENQUIRY_API_URL as string | undefined)?.trim() ?? ''

  return {
    supabaseUrl,
    supabaseAnonKey,
    customEndpoint,
    configured: Boolean(customEndpoint || (supabaseUrl && supabaseAnonKey)),
  }
}

export function isEnquiryBackendConfigured(): boolean {
  return getBackendConfig().configured
}

function readLastSubmitTimestamp(): number {
  try {
    const raw = window.sessionStorage.getItem(RECENT_SUBMIT_KEY)
    const parsed = raw ? Number(raw) : 0
    return Number.isFinite(parsed) ? parsed : 0
  } catch {
    return 0
  }
}

function writeLastSubmitTimestamp(ts: number): void {
  try {
    window.sessionStorage.setItem(RECENT_SUBMIT_KEY, String(ts))
  } catch {
    // Ignore storage unavailability in restricted contexts
  }
}

/**
 * Validates and submits a project enquiry strictly to the configured backend.
 * Never fabricates a confirmation response when the backend is missing or fails.
 */
export async function submitEnquiry(
  payload: EnquirySubmissionPayload
): Promise<EnquirySubmissionResult> {
  if (payload.honeypot.trim().length > 0) {
    return {
      ok: false,
      error: 'Submission could not be processed. Please refresh the page and try again.',
    }
  }

  if (payload.elapsedMs < 1200) {
    return {
      ok: false,
      error: 'Please take a moment to review your project details before submitting.',
    }
  }

  const now = Date.now()
  const lastTs = readLastSubmitTimestamp()
  if (lastTs > 0 && now - lastTs < COOLDOWN_MS) {
    const waitSeconds = Math.ceil((COOLDOWN_MS - (now - lastTs)) / 1000)
    return {
      ok: false,
      error: `Please wait ${waitSeconds}s before submitting another enquiry.`,
    }
  }

  const service = getServiceBySlug(payload.serviceSlug)
  if (!service) {
    return {
      ok: false,
      error: 'Please choose a valid LELANIT service.',
    }
  }

  const config = getBackendConfig()
  if (!config.configured) {
    return {
      ok: false,
      error:
        'Enquiry submission backend is not configured yet (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY missing). Your details are still here—please configure Supabase or reach us directly via business@lelanit.in.',
    }
  }

  try {
    if (config.customEndpoint) {
      const response = await fetch(config.customEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: payload.fullName.trim(),
          contactNumber: payload.contactNumber.trim(),
          email: payload.email.trim(),
          company: payload.company.trim(),
          serviceSlug: service.slug,
          projectDescription: payload.projectDescription.trim(),
          estimatedBudget: payload.estimatedBudget.trim(),
          website: payload.honeypot,
        }),
      })

      const body = (await response.json().catch(() => ({}))) as {
        id?: string
        createdAt?: string
        error?: string
      }

      if (!response.ok || !body.id) {
        return {
          ok: false,
          error: body.error || 'Unable to submit your enquiry right now. Please try again.',
        }
      }

      writeLastSubmitTimestamp(Date.now())
      return {
        ok: true,
        id: body.id,
        createdAt: body.createdAt ?? new Date().toISOString(),
        serviceTitle: service.title,
      }
    }

    // Default secure Supabase RPC submission (never exposes privileged keys or reads other rows)
    const response = await fetch(`${config.supabaseUrl}/rest/v1/rpc/submit_public_enquiry`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: config.supabaseAnonKey,
        Authorization: `Bearer ${config.supabaseAnonKey}`,
      },
      body: JSON.stringify({
        p_full_name: payload.fullName.trim(),
        p_contact_number: payload.contactNumber.trim(),
        p_email: payload.email.trim(),
        p_company: payload.company.trim() || null,
        p_service_slug: service.slug,
        p_project_description: payload.projectDescription.trim(),
        p_estimated_budget: payload.estimatedBudget.trim() || null,
        p_honeypot: payload.honeypot,
      }),
    })

    if (!response.ok) {
      const errBody = (await response.json().catch(() => ({}))) as { message?: string }
      return {
        ok: false,
        error:
          errBody.message ||
          'We could not save your enquiry right now. Your inputs are preserved—please try again.',
      }
    }

    const rows = (await response.json().catch(() => [])) as Array<{
      id?: string
      created_at?: string
    }>
    const created = Array.isArray(rows) ? rows[0] : undefined

    if (!created?.id) {
      return {
        ok: false,
        error: 'Backend confirmation was incomplete. Please retry or contact business@lelanit.in.',
      }
    }

    writeLastSubmitTimestamp(Date.now())
    return {
      ok: true,
      id: created.id,
      createdAt: created.created_at ?? new Date().toISOString(),
      serviceTitle: service.title,
    }
  } catch {
    return {
      ok: false,
      error:
        'Network error while sending your enquiry. Your details are preserved—please check your connection and try again.',
    }
  }
}
