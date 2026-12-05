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

## Still to build

- Owner login + dashboard (menu editing, CSV import/export, category images)
- Super-admin view (restaurant status/trial management)
- Marketing/landing page (currently a placeholder)
