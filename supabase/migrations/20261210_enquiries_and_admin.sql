-- LELANIT — Secure Project Enquiries & Admin Access Migration
-- Stores project enquiries submitted via the central Work With Us experience.
-- Public visitors cannot query or modify enquiries; only verified admins can read and update status.

create extension if not exists pgcrypto;

create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (char_length(btrim(full_name)) between 2 and 120),
  contact_number text not null check (char_length(btrim(contact_number)) between 7 and 24),
  email text not null check (
    char_length(btrim(email)) between 5 and 160
    and btrim(email) ~* '^[^\s@]+@[^\s@]+\.[^\s@]+$'
  ),
  company text check (company is null or char_length(btrim(company)) <= 140),
  service_slug text not null check (
    service_slug in (
      'event-management',
      'brand-activations',
      'marketing-promotions',
      'graphic-design',
      'video-production',
      'web-development'
    )
  ),
  service_title text not null check (char_length(btrim(service_title)) between 3 and 120),
  project_description text not null check (char_length(btrim(project_description)) between 12 and 4000),
  estimated_budget text check (estimated_budget is null or char_length(btrim(estimated_budget)) <= 80),
  status text not null default 'new' check (status in ('new', 'reviewing', 'contacted', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists enquiries_created_at_idx on public.enquiries (created_at desc);
create index if not exists enquiries_service_slug_idx on public.enquiries (service_slug);
create index if not exists enquiries_email_created_idx on public.enquiries (lower(email), created_at desc);

-- Keep updated_at current on admin status updates
create or replace function public.set_enquiry_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_enquiries_updated_at on public.enquiries;
create trigger trg_enquiries_updated_at
before update on public.enquiries
for each row
execute function public.set_enquiry_updated_at();

-- Explicit admin allowlist table (complementing JWT app_metadata.role = 'admin')
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.enquiries enable row level security;
alter table public.admin_users enable row level security;

-- Lock down direct table privileges for anon; authenticated users are gated by RLS
revoke all on public.enquiries from anon;
revoke all on public.admin_users from anon, authenticated;
grant select, update (status, updated_at) on public.enquiries to authenticated;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select (
    coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin'
    or exists (
      select 1
      from public.admin_users au
      where au.user_id = auth.uid()
    )
  );
$$;

drop policy if exists "Admins can view all enquiries" on public.enquiries;
create policy "Admins can view all enquiries"
on public.enquiries
for select
to authenticated
using (public.is_admin());

drop policy if exists "Admins can update enquiry status" on public.enquiries;
create policy "Admins can update enquiry status"
on public.enquiries
for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

-- Public submission RPC with server-side validation and anti-spam rate limiting.
-- Returns only the new enquiry id and submission timestamp; never exposes other rows.
create or replace function public.submit_public_enquiry(
  p_full_name text,
  p_contact_number text,
  p_email text,
  p_company text default null,
  p_service_slug text default null,
  p_project_description text default null,
  p_estimated_budget text default null,
  p_honeypot text default ''
)
returns table (
  id uuid,
  created_at timestamptz
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_name text := btrim(coalesce(p_full_name, ''));
  v_phone text := btrim(coalesce(p_contact_number, ''));
  v_email text := lower(btrim(coalesce(p_email, '')));
  v_company text := nullif(btrim(coalesce(p_company, '')), '');
  v_slug text := btrim(coalesce(p_service_slug, ''));
  v_title text;
  v_desc text := btrim(coalesce(p_project_description, ''));
  v_budget text := nullif(btrim(coalesce(p_estimated_budget, '')), '');
  v_recent_dup int;
  v_hourly_count int;
begin
  -- Honeypot check
  if btrim(coalesce(p_honeypot, '')) <> '' then
    raise exception 'Invalid submission detected.' using errcode = '22023';
  end if;

  if char_length(v_name) < 2 or char_length(v_name) > 120 then
    raise exception 'Please provide a valid full name.' using errcode = '22023';
  end if;

  if regexp_replace(v_phone, '[^0-9]', '', 'g') !~ '^[0-9]{7,18}$' then
    raise exception 'Please provide a valid contact number.' using errcode = '22023';
  end if;

  if v_email !~* '^[^\s@]+@[^\s@]+\.[^\s@]+$' or char_length(v_email) > 160 then
    raise exception 'Please provide a valid email address.' using errcode = '22023';
  end if;

  if char_length(v_desc) < 12 or char_length(v_desc) > 4000 then
    raise exception 'Project description must be at least 12 characters.' using errcode = '22023';
  end if;

  v_title := case v_slug
    when 'event-management' then 'Event Management & Concert Production'
    when 'brand-activations' then 'Experiential Marketing & Brand Activations'
    when 'marketing-promotions' then 'Marketing & Promotions'
    when 'graphic-design' then 'Graphic Designing'
    when 'video-production' then 'Video Editing & Creative Production'
    when 'web-development' then 'Website Design & Development'
    else null
  end;

  if v_title is null then
    raise exception 'Please select a valid LELANIT service.' using errcode = '22023';
  end if;

  -- Duplicate / burst protection
  select count(*) into v_recent_dup
  from public.enquiries e
  where lower(e.email) = v_email
    and e.service_slug = v_slug
    and e.created_at > now() - interval '2 minutes';

  if v_recent_dup > 0 then
    raise exception 'A similar enquiry was just submitted. Please wait a couple of minutes before submitting again.' using errcode = 'P0001';
  end if;

  select count(*) into v_hourly_count
  from public.enquiries e
  where lower(e.email) = v_email
    and e.created_at > now() - interval '1 hour';

  if v_hourly_count >= 5 then
    raise exception 'Too many enquiries submitted from this email recently. Please try again later.' using errcode = 'P0001';
  end if;

  return query
  insert into public.enquiries (
    full_name,
    contact_number,
    email,
    company,
    service_slug,
    service_title,
    project_description,
    estimated_budget
  )
  values (
    v_name,
    v_phone,
    v_email,
    v_company,
    v_slug,
    v_title,
    v_desc,
    v_budget
  )
  returning public.enquiries.id, public.enquiries.created_at;
end;
$$;

revoke all on function public.submit_public_enquiry(text, text, text, text, text, text, text, text) from public;
grant execute on function public.submit_public_enquiry(text, text, text, text, text, text, text, text) to anon, authenticated;
