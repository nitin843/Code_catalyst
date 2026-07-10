import { supabase } from '../lib/supabase.js'
import { normalizeProduct } from './productApi.js'

const normalizeChatProduct = (row) => ({
  ...normalizeProduct(row),
  recommendationReason: row.recommendation_reason,
})

export const askChatbot = async ({ messages }) => {
  const { data, error } = await supabase.functions.invoke('chatbot', {
    body: {
      messages: messages.map(({ role, content }) => ({ role, content })),
    },
  })

  if (error) throw new Error(error.message)

  return {
    reply: data.reply,
    source: data.source,
    products: (data.products || []).map(normalizeChatProduct),
    recommendations: data.recommendations || [],
  }
}
