import { useId, useState } from 'react'
import { AlertCircle, ArrowLeft, CheckCircle2, Lock, RefreshCw, ShieldAlert } from 'lucide-react'
import {
  fetchAdminEnquiries,
  isAdminBackendConfigured,
  signInAdminWithPassword,
  updateAdminEnquiryStatus,
  type EnquiryStatus,
  type StoredEnquiry,
} from '../services/adminEnquiriesApi'

interface AdminEnquiriesPanelProps {
  onBackHome: () => void
}

const STATUS_OPTIONS: Array<{ value: EnquiryStatus; label: string }> = [
  { value: 'new', label: 'New' },
  { value: 'reviewing', label: 'Reviewing' },
  { value: 'contacted', label: 'Contacted' },
  { value: 'archived', label: 'Archived' },
]

/**
 * Prepared Admin Enquiries workspace at `/admin`.
 * Connects strictly to authenticated Supabase RLS endpoints; never exposes mock data
 * or fake authentication when backend credentials are not configured.
 */
export function AdminEnquiriesPanel({ onBackHome }: AdminEnquiriesPanelProps) {
  const configured = isAdminBackendConfigured()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [accessToken, setAccessToken] = useState<string | null>(null)
  const [adminEmail, setAdminEmail] = useState<string | null>(null)
  const [authError, setAuthError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [enquiries, setEnquiries] = useState<StoredEnquiry[]>([])
  const [dataError, setDataError] = useState<string | null>(null)
  const [updatingId, setUpdatingId] = useState<string | null>(null)

  const emailId = useId()
  const passwordId = useId()

  const loadEnquiries = async (token: string) => {
    setLoading(true)
    setDataError(null)
    const res = await fetchAdminEnquiries(token)
    setLoading(false)
    if (!res.ok) {
      setDataError(res.error)
      return
    }
    setEnquiries(res.enquiries)
  }

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault()
    setAuthError(null)
    if (!email.trim() || !password) {
      setAuthError('Please enter your administrator email and password.')
      return
    }
    setLoading(true)
    const res = await signInAdminWithPassword(email, password)
    setLoading(false)
    if (!res.ok) {
      setAuthError(res.error)
      return
    }
    setAccessToken(res.accessToken)
    setAdminEmail(res.userEmail)
    void loadEnquiries(res.accessToken)
  }

  const handleStatusChange = async (id: string, nextStatus: EnquiryStatus) => {
    if (!accessToken) return
    setUpdatingId(id)
    const res = await updateAdminEnquiryStatus(accessToken, id, nextStatus)
    setUpdatingId(null)
    if (!res.ok) {
      setDataError(res.error)
      return
    }
    setEnquiries((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: nextStatus } : item))
    )
  }

  return (
    <div className="min-h-dvh bg-[#07070a] px-5 pb-24 pt-28 text-white sm:px-8 lg:px-10">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBackHome}
            className="glass-surface-dark inline-flex items-center gap-2 rounded-full px-4 py-2 text-[12.5px] font-medium text-zinc-200 transition-colors hover:border-white/30 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Home</span>
          </button>

          <span className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.04] px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-300">
            <Lock className="h-3.5 w-3.5 text-violet-400" aria-hidden="true" />
            <span>Admin Enquiries</span>
          </span>
        </div>

        <h1 className="font-display text-[clamp(1.85rem,3.6vw,2.75rem)] font-bold tracking-[-0.03em] text-white">
          PROJECT ENQUIRIES CONSOLE
        </h1>

        {!configured ? (
          <div className="glass-surface-dark mt-8 rounded-3xl p-6 sm:p-8">
            <div className="flex items-start gap-3">
              <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" aria-hidden="true" />
              <div>
                <h2 className="font-display text-[1.1rem] font-semibold text-white">
                  Supabase Backend Not Configured Yet
                </h2>
                <p className="mt-2 text-[14px] leading-[1.65] text-zinc-300">
                  Admin enquiry review connects to Supabase Authentication and Row Level Security
                  defined in <code className="text-violet-300">supabase/migrations/20261210_enquiries_and_admin.sql</code>.
                </p>
                <p className="mt-2 text-[13.5px] leading-[1.6] text-zinc-400">
                  Set <code className="text-zinc-200">VITE_SUPABASE_URL</code> and{' '}
                  <code className="text-zinc-200">VITE_SUPABASE_ANON_KEY</code>, apply the SQL
                  migration, and add an administrator account to{' '}
                  <code className="text-zinc-200">public.admin_users</code> to enable live sign-in.
                </p>
              </div>
            </div>
          </div>
        ) : !accessToken ? (
          <form
            onSubmit={handleSignIn}
            className="auth-glass-panel mt-8 max-w-md rounded-[26px] p-6 sm:p-8"
          >
            <h2 className="font-display text-[1.25rem] font-semibold text-white">
              Administrator Sign In
            </h2>
            <p className="mt-1.5 text-[13.5px] text-zinc-400">
              Sign in with an authorised LELANIT admin account to review submitted enquiries.
            </p>

            <div className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor={emailId}
                  className="mb-1.5 block text-[12px] font-medium text-zinc-300"
                >
                  Admin Email
                </label>
                <input
                  id={emailId}
                  type="email"
                  autoComplete="username"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="min-h-[46px] w-full rounded-xl border border-white/15 bg-white/[0.06] px-3.5 text-[15px] text-white focus:border-violet-400 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor={passwordId}
                  className="mb-1.5 block text-[12px] font-medium text-zinc-300"
                >
                  Password
                </label>
                <input
                  id={passwordId}
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="min-h-[46px] w-full rounded-xl border border-white/15 bg-white/[0.06] px-3.5 text-[15px] text-white focus:border-violet-400 focus:outline-none"
                />
              </div>

              {authError && (
                <p
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-rose-400/35 bg-rose-500/10 px-3 py-2.5 text-[13px] text-rose-200"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{authError}</span>
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="min-h-[46px] w-full rounded-full bg-white px-5 py-2.5 text-[12.5px] font-semibold uppercase tracking-[0.12em] text-neutral-950 transition-colors hover:bg-violet-400 hover:text-white disabled:opacity-60"
              >
                {loading ? 'Signing In...' : 'Sign In'}
              </button>
            </div>
          </form>
        ) : (
          <div className="mt-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-4">
              <div className="flex items-center gap-2.5 text-[13.5px] text-zinc-300">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                <span>
                  Signed in as <strong className="text-white">{adminEmail}</strong>
                </span>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => void loadEnquiries(accessToken)}
                  disabled={loading}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.05] px-3.5 py-1.5 text-[12px] font-medium text-zinc-200 hover:bg-white/10"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Refresh</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAccessToken(null)
                    setAdminEmail(null)
                    setEnquiries([])
                  }}
                  className="rounded-full border border-white/15 px-3.5 py-1.5 text-[12px] font-medium text-zinc-300 hover:bg-white/10"
                >
                  Sign Out
                </button>
              </div>
            </div>

            {dataError && (
              <p
                role="alert"
                className="flex items-start gap-2 rounded-2xl border border-rose-400/35 bg-rose-500/10 px-4 py-3 text-[13.5px] text-rose-200"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{dataError}</span>
              </p>
            )}

            {enquiries.length === 0 && !loading && !dataError ? (
              <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-8 text-center text-[14px] text-zinc-400">
                No project enquiries submitted yet.
              </div>
            ) : (
              <div className="space-y-4">
                {enquiries.map((item) => (
                  <article
                    key={item.id}
                    className="rounded-2xl border border-white/10 bg-[#0e0e14] p-5 sm:p-6"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <span className="inline-flex rounded-full border border-violet-400/35 bg-violet-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-violet-200">
                          {item.service_title}
                        </span>
                        <h3 className="font-display mt-2 text-[1.1rem] font-semibold text-white">
                          {item.full_name}
                          {item.company ? (
                            <span className="ml-2 text-[13.5px] font-normal text-zinc-400">
                              · {item.company}
                            </span>
                          ) : null}
                        </h3>
                        <p className="mt-1 text-[13px] text-zinc-400">
                          {item.email} · {item.contact_number} ·{' '}
                          {new Date(item.created_at).toLocaleString()}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <label
                          htmlFor={`status-${item.id}`}
                          className="text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-400"
                        >
                          Status
                        </label>
                        <select
                          id={`status-${item.id}`}
                          value={item.status}
                          disabled={updatingId === item.id}
                          onChange={(e) =>
                            void handleStatusChange(item.id, e.target.value as EnquiryStatus)
                          }
                          className="rounded-lg border border-white/15 bg-[#161622] px-3 py-1.5 text-[12.5px] font-medium text-white focus:border-violet-400 focus:outline-none"
                        >
                          {STATUS_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <p className="mt-4 whitespace-pre-wrap text-[14px] leading-[1.6] text-zinc-300">
                      {item.project_description}
                    </p>

                    {item.estimated_budget && (
                      <p className="mt-3 text-[12.5px] text-zinc-400">
                        Estimated Budget:{' '}
                        <span className="font-medium text-zinc-200">{item.estimated_budget}</span>
                      </p>
                    )}
                  </article>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
