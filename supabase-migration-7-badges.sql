-- Migration 7 — "Popular" and "Best Seller" badges on menu items.
-- Run in the Supabase SQL Editor. Safe to run twice.
-- Run it BEFORE the matching deploy, or menu pages will show no items.
alter table menu_items
  add column if not exists is_popular boolean not null default false,
  add column if not exists is_best_seller boolean not null default false;
