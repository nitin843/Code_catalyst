import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { corsHeaders, jsonResponse } from '../_shared/cors.ts'
import { findProduct as findFallbackProduct } from '../_shared/products.ts'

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
  const customer = body.customer || {}
  const items = Array.isArray(body.items) ? body.items : []
  const sessionId = body.session_id
  const clientOrderId = body.client_order_id

  if (!userId && !sessionId) return jsonResponse({ error: 'Missing user or guest session' }, 400)
  if (!clientOrderId) return jsonResponse({ error: 'Missing client order id' }, 400)
  if (!customer.name || !customer.phone || !customer.shipping_address?.street || !customer.shipping_address?.city || !customer.shipping_address?.district) {
    return jsonResponse({ error: 'Missing required customer or delivery fields' }, 400)
  }
  if (items.length === 0) return jsonResponse({ error: 'Order must contain at least one item' }, 400)

  const orderItems = []
  let subtotal = 0
  const productIds = [...new Set(items.map((item) => item.product_id).filter(Boolean))]
  const { data: databaseProducts, error: productsError } = await supabase
    .from('products')
    .select('id, name, price, image_url, status')
    .in('id', productIds)

  if (productsError) return jsonResponse({ error: productsError.message }, 500)

  const databaseProductsById = new Map((databaseProducts || []).map((product) => [product.id, product]))

  for (const item of items) {
    const databaseProduct = databaseProductsById.get(item.product_id)
    const fallbackProduct = findFallbackProduct(item.product_id)
    const product = databaseProduct
      ? {
          id: databaseProduct.id,
          name: databaseProduct.name,
          price: Number(databaseProduct.price),
          image: databaseProduct.image_url,
          active: databaseProduct.status === 'Active',
        }
      : fallbackProduct
        ? { ...fallbackProduct, active: true }
        : null
    const quantity = Number(item.quantity)

    if (!product || !product.active || !Number.isInteger(quantity) || quantity < 1) {
      return jsonResponse({ error: `Invalid order item: ${item.product_id}` }, 400)
    }

    const lineTotal = product.price * quantity
    subtotal += lineTotal
    orderItems.push({
      product_id: product.id,
      product_name: product.name,
      quantity,
      unit_price: product.price,
      line_total: lineTotal,
      product_image: product.image,
      selected_options: item.selected_options || {},
    })
  }

  const shippingFee = 0
  const discount = 0
  const totalAmount = subtotal + shippingFee - discount

  const { data, error } = await supabase.rpc('create_order_from_payload', {
    p_order: {
      client_order_id: clientOrderId,
      user_id: userId,
      session_id: sessionId,
      customer_name: customer.name,
      customer_email: customer.email,
      customer_phone: customer.phone,
      shipping_address: customer.shipping_address,
      subtotal,
      shipping_fee: shippingFee,
      discount,
      total_amount: totalAmount,
      currency: body.currency || 'NPR',
      payment_method: customer.payment_method || 'cash_on_delivery',
      customer_note: customer.note,
    },
    p_items: orderItems,
  })

  if (error) return jsonResponse({ error: error.message }, 500)

  return jsonResponse(data)
})
