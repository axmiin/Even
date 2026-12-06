-- ============================================================
-- Migration 3 — category image storage
-- Run this in the SQL Editor, same project as before.
-- ============================================================

-- A public bucket for category images. Public so the customer-
-- facing menu (anonymous visitors) can load images directly by URL.
insert into storage.buckets (id, name, public)
values ('category-images', 'category-images', true)
on conflict (id) do nothing;

-- Anyone can view images (needed for the public menu page).
create policy "public can view category images"
  on storage.objects for select
  to public
  using (bucket_id = 'category-images');

-- Any logged-in owner can upload/replace/delete images in this
-- bucket. (App code always uploads under a path starting with
-- the owner's own restaurant_id, so in practice an owner only
-- ever touches their own images — this policy keeps setup simple
-- for v1 rather than parsing the storage path in SQL.)
create policy "authenticated can upload category images"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'category-images');

create policy "authenticated can update category images"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'category-images');

create policy "authenticated can delete category images"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'category-images');
