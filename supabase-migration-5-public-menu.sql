-- ============================================================
-- Migration 5 — let anonymous visitors read published menus
-- Run this in the SQL Editor, same project as before.
--
-- Symptom this fixes: the public menu link shows "The menu is being
-- prepared" when you are signed out (it works while signed in as the
-- owner), because the categories/menu_items tables had no read access
-- for anonymous visitors.
-- ============================================================

-- Is this restaurant publicly visible (not disabled, not expired)?
-- SECURITY DEFINER so it can look at the restaurants table, which
-- anonymous visitors are not allowed to read directly.
create or replace function restaurant_is_public(p_restaurant_id uuid)
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from restaurants r
    where r.id = p_restaurant_id
      and r.status <> 'disabled'
      and r.access_until >= now()
  );
$$;

grant execute on function restaurant_is_public(uuid) to anon, authenticated;
grant select on categories, menu_items to anon;

drop policy if exists "public can read menu categories" on categories;
create policy "public can read menu categories"
  on categories for select
  to anon, authenticated
  using (restaurant_is_public(restaurant_id));

drop policy if exists "public can read menu items" on menu_items;
create policy "public can read menu items"
  on menu_items for select
  to anon, authenticated
  using (
    exists (
      select 1 from categories c
      where c.id = menu_items.category_id
        and restaurant_is_public(c.restaurant_id)
    )
  );
