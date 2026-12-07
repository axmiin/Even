-- ============================================================
-- Migration 4 — restaurant logo storage
-- Run this in the SQL Editor, same project as before.
-- ============================================================

insert into storage.buckets (id, name, public)
values ('restaurant-logos', 'restaurant-logos', true)
on conflict (id) do nothing;

create policy "public can view restaurant logos"
  on storage.objects for select
  to public
  using (bucket_id = 'restaurant-logos');

create policy "authenticated can upload restaurant logos"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'restaurant-logos');

create policy "authenticated can update restaurant logos"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'restaurant-logos');

create policy "authenticated can delete restaurant logos"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'restaurant-logos');
