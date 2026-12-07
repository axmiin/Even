# Menu App

## Setup

1. `npm install`
2. Copy `.env.example` to `.env.local` and fill in your Supabase project URL + anon key (Project Settings > API in your Supabase dashboard — the **new** project you ran `menu-app-schema.sql` in).
3. `npm run dev`

## Testing a tenant's menu locally — no domain needed yet

With `NEXT_PUBLIC_ROOT_DOMAIN=localhost` (the default in `.env.example`), any subdomain works automatically in the browser:

```
http://huvan-cafe.localhost:3000
```

For this to show anything, you need a restaurant row with `subdomain = 'huvan-cafe'` in your Supabase `restaurants` table, plus at least one category and menu item. Until the owner dashboard exists, add this manually via the Supabase Table Editor or SQL:

```sql
insert into restaurants (owner_id, subdomain, name, currency, contact_name, contact_email)
values ('<any-existing-auth-user-uuid>', 'huvan-cafe', 'Huvan Café', 'MVR', 'Your Name', 'you@example.com');

-- copy the returned id, then:
insert into categories (restaurant_id, name, sort_order)
values ('<restaurant-id>', 'Coffee & Drinks', 0);

insert into menu_items (category_id, name, description, price, sort_order)
values ('<category-id>', 'Flat White', 'Double shot, steamed milk', 45, 0);
```

`http://localhost:3000` (no subdomain) shows the marketing page placeholder.

## Going live later, once you have a domain

1. Add your domain to Cloudflare, add a wildcard DNS record: `*` → your app.
2. In production environment variables, set `NEXT_PUBLIC_ROOT_DOMAIN` to your real domain (e.g. `menuhub.com`) instead of `localhost`.
3. Deploy.

No code changes — the middleware already reads `ROOT_DOMAIN` from this one variable.

## Setting up self-serve signup (do this once)

1. Run `supabase-migration-2-signup.sql` in the SQL Editor (after the original schema).
2. In Supabase: **Authentication → Providers → Email**, turn **off** "Confirm email" for now. Without this, signup creates the account but returns no active session, and the restaurant row can't be created in the same step. (You can turn confirmation back on later once real email sending is set up.)

## Trying the full flow locally

1. `npm run dev`
2. Visit `http://localhost:3000/signup`, create a test restaurant (e.g. subdomain `huvan-cafe`).
3. You'll land on `/dashboard` — shows status (trial), access countdown, view count, and a link to the public menu.
4. Visit `http://localhost:3000/admin` — you'll be redirected back to `/dashboard` unless your logged-in user is in the `super_admins` table. Log in as your super-admin account separately (or add this account to `super_admins`) to see the admin list and try "Extend 1yr" / "Disable".
5. Disabling a restaurant here should make its public menu show "currently unavailable" immediately.

## Setting up the menu editor (do this once)

Run `supabase-migration-3-storage.sql` in the SQL Editor — it creates the `category-images` storage bucket and its access policies. Without this, category image uploads on `/dashboard/menu` will fail.

## Setting up the restaurant settings page (do this once)

Run `supabase-migration-4-logos.sql` in the SQL Editor — it creates the `restaurant-logos` storage bucket and its access policies. Without this, logo upload on `/dashboard/settings` will fail.

## Letting signed-out visitors see menus (do this once)

Run `supabase-migration-5-public-menu.sql` in the SQL Editor. Without it, the public menu link shows "The menu is being prepared" to anyone who isn't signed in.

## What's built

- Marketing homepage (`/`) — automatically links to the Huvan Café demo if a restaurant with subdomain `huvan-cafe` exists and isn't disabled
- Signup / login (`/signup`, `/login`)
- Owner dashboard (`/dashboard`) — status, trial countdown, view count, public menu link
- Menu editor (`/dashboard/menu`) — categories, items, image upload, CSV import/export
- Restaurant settings (`/dashboard/settings`) — name, currency, logo
- Super-admin view (`/admin`) — extend/disable any restaurant
- Public menu pages (`/sites/[subdomain]`, or the real subdomain once a domain is configured)

## Still to build

- Nothing major — remaining polish is up to you (e.g. built-in theme switching, which was mentioned as a later feature)
