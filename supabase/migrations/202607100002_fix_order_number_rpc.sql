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
