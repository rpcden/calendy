alter table public.orders
  add column if not exists checkout_key text,
  add column if not exists booking_amount integer not null default 0,
  add column if not exists remaining_cod integer not null default 0,
  add column if not exists preorder_discount integer not null default 0,
  add column if not exists dispatch_status text not null default 'not_dispatched',
  add column if not exists cancellation jsonb,
  add column if not exists refund_history jsonb not null default '[]'::jsonb;

create index if not exists orders_vk_created_at_idx on public.orders (created_at desc)
  where items @> '[{"kind":"vk-edition"}]'::jsonb;

create unique index if not exists orders_checkout_key_unique_idx on public.orders (checkout_key)
  where checkout_key is not null;
