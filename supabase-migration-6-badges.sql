-- ============================================================
-- Migration 6 — "Sold out" and "Chef's pick" badges on menu items
-- Run this in the Supabase SQL Editor (same project as before).
-- Safe to run twice. Until it has run, the menu pages will show
-- no items, so run it right after deploying.
-- ============================================================

alter table menu_items
  add column if not exists sold_out boolean not null default false,
  add column if not exists is_special boolean not null default false;
