-- ==========================================================================
-- FIX: grants for the products table.
-- --------------------------------------------------------------------------
-- Supabase's REST API needs explicit GRANTs on top of the RLS policies.
-- Normally these are created automatically by the Table Editor, but when a
-- table is created with plain SQL they can be missing — which blocks the
-- website with "permission denied for table products".
-- Run once in the SQL editor. Safe to run again any time.
-- ==========================================================================

-- anon = the public website (read-only; RLS limits it to active products)
grant select on public.products to anon;

-- authenticated = any signed-in staff member (full access per RLS)
grant select, insert, update, delete on public.products to authenticated;

-- Let staff call the helper function too (optional, future use)
grant execute on function public.effective_price(numeric, int) to anon, authenticated;
