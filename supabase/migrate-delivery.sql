-- ==========================================================================
-- Delivery support - new columns on the orders table.
-- RUN THIS ONCE in the Supabase SQL editor.
--
-- Adds:
--   shipping_fee  - the delivery fee charged (0 = pickup / arrange-in-chat)
--   address       - delivery address (empty for pickup)
--
-- The existing "fulfilment" column already exists; its values are now
-- 'pickup' | 'sriAman' | 'sarawak' | 'peninsular' | 'whatsapp'.
--
-- Safe to run again (if not exists). No statements that can error.
-- ==========================================================================

alter table public.orders
  add column if not exists shipping_fee numeric not null default 0;

alter table public.orders
  add column if not exists address text not null default '';
