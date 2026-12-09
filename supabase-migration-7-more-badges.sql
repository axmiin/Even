-- ============================================================
-- Migration 7 — "Popular" and "Best seller" badges on menu items
-- Run this in the Supabase SQL Editor (same project as before).
-- Safe to run twice. Until it has run, the menu pages will show
-- no items, so run it right after deploying.
-- ============================================================

alter table menu_items
  add column if not exists is_popular boolean not null default false,
  add column if not exists is_best_seller boolean not null default false;
