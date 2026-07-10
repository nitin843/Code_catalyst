create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table if not exists public.carts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  session_id text,
  status text not null default 'active' check (status in ('active', 'converted', 'abandoned')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (user_id is not null or session_id is not null)
);

create unique index if not exists carts_one_active_per_user_idx
  on public.carts(user_id)
  where status = 'active' and user_id is not null;

create unique index if not exists carts_one_active_per_session_idx
  on public.carts(session_id)
  where status = 'active' and session_id is not null;

create table if not exists public.cart_items (
  id uuid primary key default gen_random_uuid(),
  cart_id uuid not null references public.carts(id) on delete cascade,
  product_id text not null,
  product_name text not null,
  quantity integer not null check (quantity > 0),
  unit_price numeric(12, 2) not null check (unit_price >= 0),
  product_image text,
  selected_options jsonb not null default '{}'::jsonb,
  selected_options_key text generated always as (md5(coalesce(selected_options::text, '{}'::text))) stored,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (cart_id, product_id, selected_options_key)
);

create index if not exists cart_items_cart_id_idx on public.cart_items(cart_id);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  client_order_id text unique,
  user_id uuid references auth.users(id) on delete set null,
  session_id text,
  customer_name text not null,
  customer_email text,
  customer_phone text not null,
  shipping_address jsonb not null,
  subtotal numeric(12, 2) not null check (subtotal >= 0),
  shipping_fee numeric(12, 2) not null default 0 check (shipping_fee >= 0),
  discount numeric(12, 2) not null default 0 check (discount >= 0),
  total_amount numeric(12, 2) not null check (total_amount >= 0),
  currency text not null default 'NPR',
  payment_method text not null,
  payment_status text not null default 'pending' check (payment_status in ('pending', 'paid', 'failed', 'refunded')),
  order_status text not null default 'pending' check (order_status in ('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled')),
  customer_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (user_id is not null or session_id is not null)
);

create index if not exists orders_user_id_idx on public.orders(user_id);
create index if not exists orders_session_id_idx on public.orders(session_id);
create index if not exists orders_created_at_idx on public.orders(created_at desc);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id text not null,
  product_name text not null,
  quantity integer not null check (quantity > 0),
  unit_price numeric(12, 2) not null check (unit_price >= 0),
  line_total numeric(12, 2) not null check (line_total >= 0),
  product_image text,
  selected_options jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists order_items_order_id_idx on public.order_items(order_id);
create index if not exists order_items_product_id_idx on public.order_items(product_id);

drop trigger if exists set_carts_updated_at on public.carts;
create trigger set_carts_updated_at
before update on public.carts
for each row execute function public.set_updated_at();

drop trigger if exists set_cart_items_updated_at on public.cart_items;
create trigger set_cart_items_updated_at
before update on public.cart_items
for each row execute function public.set_updated_at();

drop trigger if exists set_orders_updated_at on public.orders;
create trigger set_orders_updated_at
before update on public.orders
for each row execute function public.set_updated_at();

alter table public.carts enable row level security;
alter table public.cart_items enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

drop policy if exists "Authenticated customers can read own carts" on public.carts;
create policy "Authenticated customers can read own carts"
on public.carts for select
to authenticated
using (auth.uid() = user_id);

drop policy if exists "Authenticated customers can insert own carts" on public.carts;
create policy "Authenticated customers can insert own carts"
on public.carts for insert
to authenticated
with check (auth.uid() = user_id);

drop policy if exists "Authenticated customers can update own active carts" on public.carts;
create policy "Authenticated customers can update own active carts"
on public.carts for update
to authenticated
using (auth.uid() = user_id and status = 'active')
with check (auth.uid() = user_id);

drop policy if exists "Authenticated customers can read own cart items" on public.cart_items;
create policy "Authenticated customers can read own cart items"
on public.cart_items for select
to authenticated
using (
  exists (
    select 1 from public.carts
    where carts.id = cart_items.cart_id
      and carts.user_id = auth.uid()
  )
);

drop policy if exists "Authenticated customers can read own orders" on public.orders;
create policy "Authenticated customers can read own orders"
on public.orders for select
to authenticated
using (auth.uid() = user_id);

drop policy if exists "Authenticated customers can read own order items" on public.order_items;
create policy "Authenticated customers can read own order items"
on public.order_items for select
to authenticated
using (
  exists (
    select 1 from public.orders
    where orders.id = order_items.order_id
      and orders.user_id = auth.uid()
  )
);

create or replace function public.create_order_from_payload(
  p_order jsonb,
  p_items jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order_id uuid;
  v_order_number text;
  v_existing orders%rowtype;
  v_item jsonb;
begin
  if p_order ? 'client_order_id' then
    select * into v_existing
    from public.orders
    where client_order_id = p_order->>'client_order_id';

    if found then
      return jsonb_build_object('order_id', v_existing.id, 'order_number', v_existing.order_number, 'deduped', true);
    end if;
  end if;

  v_order_number := 'NS-' || to_char(now(), 'YYYYMMDD') || '-' || upper(substr(md5(random()::text || clock_timestamp()::text), 1, 8));

  insert into public.orders (
    order_number,
    client_order_id,
    user_id,
    session_id,
    customer_name,
    customer_email,
    customer_phone,
    shipping_address,
    subtotal,
    shipping_fee,
    discount,
    total_amount,
    currency,
    payment_method,
    payment_status,
    order_status,
    customer_note
  ) values (
    v_order_number,
    p_order->>'client_order_id',
    nullif(p_order->>'user_id', '')::uuid,
    p_order->>'session_id',
    p_order->>'customer_name',
    nullif(p_order->>'customer_email', ''),
    p_order->>'customer_phone',
    p_order->'shipping_address',
    (p_order->>'subtotal')::numeric,
    (p_order->>'shipping_fee')::numeric,
    (p_order->>'discount')::numeric,
    (p_order->>'total_amount')::numeric,
    p_order->>'currency',
    p_order->>'payment_method',
    'pending',
    'pending',
    nullif(p_order->>'customer_note', '')
  )
  returning id into v_order_id;

  for v_item in select * from jsonb_array_elements(p_items)
  loop
    insert into public.order_items (
      order_id,
      product_id,
      product_name,
      quantity,
      unit_price,
      line_total,
      product_image,
      selected_options
    ) values (
      v_order_id,
      v_item->>'product_id',
      v_item->>'product_name',
      (v_item->>'quantity')::integer,
      (v_item->>'unit_price')::numeric,
      (v_item->>'line_total')::numeric,
      nullif(v_item->>'product_image', ''),
      coalesce(v_item->'selected_options', '{}'::jsonb)
    );
  end loop;

  update public.carts
  set status = 'converted'
  where status = 'active'
    and (
      (p_order ? 'user_id' and user_id = nullif(p_order->>'user_id', '')::uuid)
      or (session_id = p_order->>'session_id')
    );

  return jsonb_build_object('order_id', v_order_id, 'order_number', v_order_number, 'deduped', false);
end;
$$;

revoke execute on function public.create_order_from_payload(jsonb, jsonb) from public;
revoke execute on function public.create_order_from_payload(jsonb, jsonb) from anon;
revoke execute on function public.create_order_from_payload(jsonb, jsonb) from authenticated;
