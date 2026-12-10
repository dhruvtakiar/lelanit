// Optional Supabase Edge Function endpoint for public project enquiries.
// Deploy with: supabase functions deploy submit-enquiry --no-verify-jwt
// Uses SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY from Supabase Function Secrets (never in frontend code).

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const ALLOWED_SERVICES: Record<string, string> = {
  'event-management': 'Event Management & Concert Production',
  'brand-activations': 'Experiential Marketing & Brand Activations',
  'marketing-promotions': 'Marketing & Promotions',
  'graphic-design': 'Graphic Designing',
  'video-production': 'Video Editing & Creative Production',
  'web-development': 'Website Design & Development',
}

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

function jsonResponse(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders })
  }

  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed.' }, 405)
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL')
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
  if (!supabaseUrl || !serviceRoleKey) {
    return jsonResponse({ error: 'Server configuration missing.' }, 500)
  }

  let payload: Record<string, unknown>
  try {
    payload = await req.json()
  } catch {
    return jsonResponse({ error: 'Invalid JSON request body.' }, 400)
  }

  const honeypot = String(payload.website ?? '').trim()
  if (honeypot.length > 0) {
    return jsonResponse({ error: 'Invalid submission.' }, 400)
  }

  const fullName = String(payload.fullName ?? '').trim()
  const contactNumber = String(payload.contactNumber ?? '').trim()
  const email = String(payload.email ?? '').trim().toLowerCase()
  const company = String(payload.company ?? '').trim()
  const serviceSlug = String(payload.serviceSlug ?? '').trim()
  const projectDescription = String(payload.projectDescription ?? '').trim()
  const estimatedBudget = String(payload.estimatedBudget ?? '').trim()

  if (fullName.length < 2 || fullName.length > 120) {
    return jsonResponse({ error: 'Please enter a valid full name.' }, 400)
  }
  const digits = contactNumber.replace(/\D/g, '')
  if (digits.length < 7 || digits.length > 18) {
    return jsonResponse({ error: 'Please enter a valid contact number.' }, 400)
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 160) {
    return jsonResponse({ error: 'Please enter a valid email address.' }, 400)
  }
  const serviceTitle = ALLOWED_SERVICES[serviceSlug]
  if (!serviceTitle) {
    return jsonResponse({ error: 'Please select a valid LELANIT service.' }, 400)
  }
  if (projectDescription.length < 12 || projectDescription.length > 4000) {
    return jsonResponse(
      { error: 'Please share at least 12 characters describing your project.' },
      400
    )
  }

  const adminClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false },
  })

  const twoMinutesAgo = new Date(Date.now() - 2 * 60 * 1000).toISOString()
  const { count: recentCount, error: rateError } = await adminClient
    .from('enquiries')
    .select('id', { count: 'exact', head: true })
    .eq('email', email)
    .eq('service_slug', serviceSlug)
    .gte('created_at', twoMinutesAgo)

  if (rateError) {
    return jsonResponse({ error: 'Unable to validate request rate.' }, 500)
  }
  if ((recentCount ?? 0) > 0) {
    return jsonResponse(
      { error: 'A similar enquiry was just submitted. Please wait before retrying.' },
      429
    )
  }

  const { data, error } = await adminClient
    .from('enquiries')
    .insert({
      full_name: fullName,
      contact_number: contactNumber,
      email,
      company: company || null,
      service_slug: serviceSlug,
      service_title: serviceTitle,
      project_description: projectDescription,
      estimated_budget: estimatedBudget || null,
    })
    .select('id, created_at')
    .single()

  if (error || !data) {
    return jsonResponse({ error: 'Failed to save your enquiry. Please try again.' }, 500)
  }

  return jsonResponse({ id: data.id, createdAt: data.created_at }, 201)
})
