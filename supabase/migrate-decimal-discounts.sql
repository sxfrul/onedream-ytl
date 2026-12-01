-- ==========================================================================
-- FIX: allow decimal discounts (e.g. RM4.00 → RM3.99 = 0.25% off).
-- Run once in the Supabase SQL editor. Safe to run again.
--
-- Why: the column was created as whole-number percent. Staff now enter a
-- direct sale price in the admin form, which converts it to a percent —
-- small discounts need decimals.
--
-- NOTE: existing discounts are converted automatically by Postgres.
-- ==========================================================================

alter table public.products
  alter column discount_percent type numeric
  using discount_percent::numeric;

-- effective_price stays correct: it already accepts numeric inputs.
