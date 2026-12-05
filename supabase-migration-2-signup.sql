-- ============================================================
-- Migration 2 — self-serve signup support
-- Run this in the SAME Supabase project, after menu-app-schema.sql
-- ============================================================

-- "trial_ends_at" now means "access_until" in general: the date
-- past which the menu auto-hides, whether they're on trial or
-- you've extended them for a paid year.
alter table restaurants rename column trial_ends_at to access_until;

-- Make sure a logged-in owner's session (not just the dashboard
-- SQL console) can call is_super_admin() via the API.
grant execute on function is_super_admin() to authenticated;

-- Owners need to be able to CREATE their own restaurant row at
-- signup, not just read/update it afterwards.
create policy "owner can insert own restaurant"
  on restaurants for insert
  with check (owner_id = auth.uid());

-- Replace the public lookup so an expired restaurant is treated
-- as disabled automatically — no manual step or scheduled job
-- needed when a trial runs out.
create or replace function get_public_restaurant(p_subdomain text)
returns table (
  id uuid,
  name text,
  logo_url text,
  currency text,
  status text
)
language sql
security definer
stable
as $$
  select
    id,
    name,
    logo_url,
    currency,
    case
      when access_until < now() then 'disabled'
      else status
    end as status
  from restaurants
  where subdomain = p_subdomain;
$$;
