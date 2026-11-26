-- Run this in the Supabase SQL editor.
create table if not exists public.orders (
  id text primary key,
  created_at timestamptz not null default now(),
  status text not null default 'placed'
    check (status in ('placed','confirmed','printing','shipped','delivered','cancelled')),
  payment_method text not null check (payment_method in ('cod','online')),
  payment_status text not null default 'pending'
    check (payment_status in ('pending','paid','failed')),
  razorpay_order_id text,
  razorpay_payment_id text,
  customer jsonb not null,
  items jsonb not null,
  subtotal integer not null,
  shipping integer not null,
  cod_fee integer not null default 0,
  total integer not null,
  courier text,
  tracking_number text
);

-- The app talks to this table only from the server with the service role key.
-- Turning on RLS with no policies blocks all access from the public anon key.
alter table public.orders enable row level security;
