import { supabase } from '../lib/supabase.js'
import { normalizeProduct } from './productApi.js'

const normalizeRecommendedProduct = (row) => ({
  ...normalizeProduct(row),
  recommendationReason: row.recommendation_reason,
  recommendationConfidence: row.recommendation_confidence,
})

export const getProductRecommendations = async ({ query }) => {
  const trimmedQuery = query.trim()

  if (!trimmedQuery) {
    return {
      products: [],
      interpretedIntent: '',
      source: 'empty',
    }
  }

  const { data, error } = await supabase.functions.invoke('recommend-products', {
    body: {
      query: trimmedQuery,
    },
  })

  if (error) throw new Error(error.message)

  return {
    products: (data.products || []).map(normalizeRecommendedProduct),
    recommendations: data.recommendations || [],
    interpretedIntent: data.interpreted_intent || trimmedQuery,
    source: data.source || 'fallback',
  }
}
