import { supabase } from '../lib/supabase.js'
import { getGuestSessionId } from './guestSession.js'

const toOrderItem = (item) => ({
  product_id: item.id,
  quantity: item.quantity,
  selected_options: null,
})

async function invokeCartSync(body) {
  const sessionId = getGuestSessionId()
  const { data, error } = await supabase.functions.invoke('sync-cart', {
    body: {
      session_id: sessionId,
      ...body,
    },
  })

  if (error) throw error
  return data
}

export const syncCartItem = (product, quantity) => invokeCartSync({
  action: 'increment',
  item: {
    product_id: product.id,
    product_name: product.name,
    quantity,
    unit_price: product.price,
    product_image: product.image || null,
    selected_options: null,
  },
})

export const syncCartQuantity = (item, quantity) => invokeCartSync({
  action: quantity > 0 ? 'set' : 'remove',
  item: {
    product_id: item.id,
    product_name: item.name,
    quantity,
    unit_price: item.price,
    product_image: item.image || null,
    selected_options: null,
  },
})

export async function createOrder({ customer, items, totals }) {
  const sessionId = getGuestSessionId()
  const { data, error } = await supabase.functions.invoke('create-order', {
    body: {
      session_id: sessionId,
      client_order_id: crypto.randomUUID(),
      customer,
      items: items.map(toOrderItem),
      totals,
      currency: 'NPR',
    },
  })

  if (error) throw error
  return data
}
