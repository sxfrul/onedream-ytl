-- ==========================================================================
-- Product descriptions - one column per language.
-- RUN THIS ONCE in the Supabase SQL editor.
--
-- Why: staff write "shade, finish, how to use" once on the product form;
-- customers read it on the product page instead of WhatsApping to ask.
--
-- Safe to run again (if not exists). No statements that can error.
-- ==========================================================================

alter table public.products
  add column if not exists description_en text not null default '';

alter table public.products
  add column if not exists description_bm text not null default '';
