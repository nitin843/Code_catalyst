import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { corsHeaders, jsonResponse } from '../_shared/cors.ts'

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (req.method !== 'POST') return jsonResponse({ error: 'Method not allowed' }, 405)

  const supabaseUrl = Deno.env.get('SUPABASE_URL')
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')

  if (!supabaseUrl || !serviceRoleKey) {
    return jsonResponse({ error: 'Missing Supabase Edge Function environment variables' }, 500)
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey)
  const authHeader = req.headers.get('authorization') || ''
  const token = authHeader.replace('Bearer ', '')
  const { data: authData } = token ? await supabase.auth.getUser(token) : { data: { user: null } }
  const userId = authData.user?.id || null
  const body = await req.json()
  const sessionId = body.session_id
  const item = body.item
  const action = body.action || 'increment'

  if (!userId && !sessionId) return jsonResponse({ error: 'Missing user or guest session' }, 400)
  if (!item?.product_id || !item?.product_name || Number(item.quantity) < 0) {
    return jsonResponse({ error: 'Invalid cart item payload' }, 400)
  }

  const cartMatch = userId ? { user_id: userId, status: 'active' } : { session_id: sessionId, status: 'active' }
  const { data: existingCart, error: cartSelectError } = await supabase
    .from('carts')
    .select('id')
    .match(cartMatch)
    .maybeSingle()

  if (cartSelectError) return jsonResponse({ error: cartSelectError.message }, 500)

  let cart = existingCart

  if (!cart) {
    const { data: insertedCart, error: insertCartError } = await supabase
      .from('carts')
      .insert({ user_id: userId, session_id: sessionId, status: 'active' })
      .select('id')
      .single()

    if (insertCartError) return jsonResponse({ error: insertCartError.message }, 500)
    cart = insertedCart
  }

  const selectedOptions = item.selected_options || {}
  const { data: matchingItems, error: itemSelectError } = await supabase
    .from('cart_items')
    .select('id, quantity, selected_options')
    .eq('cart_id', cart.id)
    .eq('product_id', item.product_id)

  if (itemSelectError) return jsonResponse({ error: itemSelectError.message }, 500)

  const existingItem = matchingItems?.find((candidate) =>
    JSON.stringify(candidate.selected_options || {}) === JSON.stringify(selectedOptions),
  )

  if (action === 'remove' || Number(item.quantity) === 0) {
    if (existingItem) {
      const { error } = await supabase.from('cart_items').delete().eq('id', existingItem.id)
      if (error) return jsonResponse({ error: error.message }, 500)
    }

    return jsonResponse({ cart_id: cart.id })
  }

  const nextQuantity = action === 'set'
    ? Number(item.quantity)
    : Number(existingItem?.quantity || 0) + Number(item.quantity)

  if (existingItem) {
    const { error } = await supabase
      .from('cart_items')
      .update({
        product_name: item.product_name,
        quantity: nextQuantity,
        unit_price: item.unit_price,
        product_image: item.product_image,
        selected_options: selectedOptions,
      })
      .eq('id', existingItem.id)

    if (error) return jsonResponse({ error: error.message }, 500)
  } else {
    const { error } = await supabase.from('cart_items').insert({
      cart_id: cart.id,
      product_id: item.product_id,
      product_name: item.product_name,
      quantity: nextQuantity,
      unit_price: item.unit_price,
      product_image: item.product_image,
      selected_options: selectedOptions,
    })

    if (error) return jsonResponse({ error: error.message }, 500)
  }

  return jsonResponse({ cart_id: cart.id })
})
