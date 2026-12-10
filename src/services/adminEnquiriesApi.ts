import type { ServiceSlug } from '../data/servicesData'

export type EnquiryStatus = 'new' | 'reviewing' | 'contacted' | 'archived'

export interface StoredEnquiry {
  id: string
  full_name: string
  contact_number: string
  email: string
  company: string | null
  service_slug: ServiceSlug
  service_title: string
  project_description: string
  estimated_budget: string | null
  status: EnquiryStatus
  created_at: string
  updated_at: string
}

function getSupabasePublicConfig() {
  const url = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim().replace(/\/+$/, '') ?? ''
  const anonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() ?? ''
  return { url, anonKey, configured: Boolean(url && anonKey) }
}

export function isAdminBackendConfigured(): boolean {
  return getSupabasePublicConfig().configured
}

export async function signInAdminWithPassword(
  email: string,
  password: string
): Promise<{ ok: true; accessToken: string; userEmail: string } | { ok: false; error: string }> {
  const { url, anonKey, configured } = getSupabasePublicConfig()
  if (!configured) {
    return {
      ok: false,
      error: 'Supabase authentication is not configured yet.',
    }
  }

  try {
    const res = await fetch(`${url}/auth/v1/token?grant_type=password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: anonKey,
      },
      body: JSON.stringify({ email: email.trim(), password }),
    })

    const data = (await res.json().catch(() => ({}))) as {
      access_token?: string
      user?: { email?: string }
      error_description?: string
      msg?: string
    }

    if (!res.ok || !data.access_token) {
      return {
        ok: false,
        error: data.error_description || data.msg || 'Invalid administrator credentials.',
      }
    }

    return {
      ok: true,
      accessToken: data.access_token,
      userEmail: data.user?.email ?? email.trim(),
    }
  } catch {
    return {
      ok: false,
      error: 'Unable to reach the authentication service.',
    }
  }
}

/**
 * Fetches enquiries exclusively for an authenticated admin session enforced by Supabase RLS.
 */
export async function fetchAdminEnquiries(
  accessToken: string
): Promise<{ ok: true; enquiries: StoredEnquiry[] } | { ok: false; error: string }> {
  const { url, anonKey, configured } = getSupabasePublicConfig()
  if (!configured) {
    return { ok: false, error: 'Supabase backend is not configured yet.' }
  }

  try {
    const res = await fetch(`${url}/rest/v1/enquiries?select=*&order=created_at.desc`, {
      method: 'GET',
      headers: {
        apikey: anonKey,
        Authorization: `Bearer ${accessToken}`,
      },
    })

    if (!res.ok) {
      return {
        ok: false,
        error:
          res.status === 401 || res.status === 403
            ? 'Access denied. Only authorised LELANIT administrators can view enquiries.'
            : 'Unable to load enquiries right now.',
      }
    }

    const enquiries = (await res.json()) as StoredEnquiry[]
    return { ok: true, enquiries: Array.isArray(enquiries) ? enquiries : [] }
  } catch {
    return { ok: false, error: 'Network error loading enquiries.' }
  }
}

export async function updateAdminEnquiryStatus(
  accessToken: string,
  enquiryId: string,
  status: EnquiryStatus
): Promise<{ ok: true } | { ok: false; error: string }> {
  const { url, anonKey, configured } = getSupabasePublicConfig()
  if (!configured) {
    return { ok: false, error: 'Supabase backend is not configured yet.' }
  }

  try {
    const res = await fetch(`${url}/rest/v1/enquiries?id=eq.${encodeURIComponent(enquiryId)}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        apikey: anonKey,
        Authorization: `Bearer ${accessToken}`,
        Prefer: 'return=minimal',
      },
      body: JSON.stringify({ status }),
    })

    if (!res.ok) {
      return { ok: false, error: 'Unable to update enquiry status.' }
    }
    return { ok: true }
  } catch {
    return { ok: false, error: 'Network error updating enquiry status.' }
  }
}
