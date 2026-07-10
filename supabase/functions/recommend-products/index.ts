import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { corsHeaders, jsonResponse } from '../_shared/cors.ts'

type Product = {
  id: string
  name: string
  slug: string
  category: string
  type: string
  price: number
  stock: number
  description: string
  image_url: string
  seller_name: string
  location: string
  rating: number
  views: number
  status: string
}

const OPENAI_MODEL = Deno.env.get('OPENAI_MODEL') || 'gpt-4.1-mini'

const normalizeQuery = (value: unknown) => String(value || '').trim().slice(0, 500)

const parseBudget = (query: string) => {
  const normalized = query.toLowerCase().replace(/,/g, '')
  const budgetMatch = normalized.match(/(?:under|below|less than|within|max|maximum|budget|upto|up to)\s*(?:npr|rs|रु|रुपैया|rupees|ruppees)?\s*(\d{2,7})/)
    || normalized.match(/(\d{2,7})\s*(?:npr|rs|रु|रुपैया|rupees|ruppees)/)

  return budgetMatch ? Number(budgetMatch[1]) : null
}

const getGiftCategoryBoosts = (query: string) => {
  const lowerQuery = query.toLowerCase()
  const boosts = new Map<string, number>()

  if (/\b(gift|present|surprise)\b/.test(lowerQuery)) {
    boosts.set('Jewelry', 12)
    boosts.set('Traditional Clothing', 10)
    boosts.set('Art & Paintings', 8)
    boosts.set('Home Decor', 8)
    boosts.set('Handmade Crafts', 7)
  }

  if (/\b(mom|mother|mum|mummy|aama|ama)\b/.test(lowerQuery)) {
    boosts.set('Traditional Clothing', (boosts.get('Traditional Clothing') || 0) + 12)
    boosts.set('Jewelry', (boosts.get('Jewelry') || 0) + 10)
    boosts.set('Organic Products', (boosts.get('Organic Products') || 0) + 6)
    boosts.set('Home Decor', (boosts.get('Home Decor') || 0) + 5)
  }

  if (/\b(food|tea|honey|spice|organic)\b/.test(lowerQuery)) {
    boosts.set('Local Food', (boosts.get('Local Food') || 0) + 12)
    boosts.set('Organic Products', (boosts.get('Organic Products') || 0) + 10)
  }

  if (/\b(decor|home|room|house)\b/.test(lowerQuery)) {
    boosts.set('Home Decor', (boosts.get('Home Decor') || 0) + 12)
    boosts.set('Bamboo & Wood Products', (boosts.get('Bamboo & Wood Products') || 0) + 8)
  }

  return boosts
}

const getSearchTokens = (query: string) => query
  .toLowerCase()
  .replace(/[^a-z0-9\s]/g, ' ')
  .split(/\s+/)
  .filter((token) => token.length > 2 && !['want', 'need', 'gift', 'under', 'below', 'less', 'than', 'with', 'for', 'the', 'and', 'ruppees', 'rupees', 'npr'].includes(token))

const fallbackRecommend = (query: string, products: Product[]) => {
  const budget = parseBudget(query)
  const categoryBoosts = getGiftCategoryBoosts(query)
  const tokens = getSearchTokens(query)

  const scoredProducts = products.map((product) => {
    const searchable = `${product.name} ${product.category} ${product.type} ${product.description} ${product.seller_name} ${product.location}`.toLowerCase()
    const tokenScore = tokens.reduce((score, token) => score + (searchable.includes(token) ? 5 : 0), 0)
    const budgetScore = budget == null
      ? 0
      : product.price <= budget
        ? 35 + Math.max(0, 10 - Math.floor((budget - product.price) / 500))
        : -80 - Math.ceil((product.price - budget) / 250)
    const categoryScore = categoryBoosts.get(product.category) || 0
    const qualityScore = Number(product.rating || 0) * 2 + Math.min(Number(product.views || 0) / 150, 8)
    const stockScore = Number(product.stock || 0) > 0 ? 5 : -20

    return {
      product,
      score: tokenScore + budgetScore + categoryScore + qualityScore + stockScore,
    }
  })

  return scoredProducts
    .sort((first, second) => second.score - first.score)
    .filter(({ score }) => score > -30)
    .slice(0, 6)
    .map(({ product, score }) => ({
      id: product.id,
      reason: budget && product.price <= budget
        ? `Fits the NPR ${budget.toLocaleString('en-NP')} budget and matches the gift intent.`
        : 'Matches the buyer intent better than keyword search.',
      confidence: Math.max(0.2, Math.min(0.95, score / 80)),
    }))
}

const parseOpenAiOutput = (data: Record<string, unknown>) => {
  const outputText = typeof data.output_text === 'string'
    ? data.output_text
    : (data.output as Array<{ content?: Array<{ type?: string; text?: string }> }> | undefined)
      ?.flatMap((item) => item.content || [])
      ?.find((content) => content.type === 'output_text' && typeof content.text === 'string')
      ?.text

  if (!outputText) return null

  return JSON.parse(outputText)
}

const askOpenAi = async (query: string, products: Product[]) => {
  const apiKey = Deno.env.get('OPENAI_API_KEY')
  if (!apiKey) return null

  const catalog = products.map((product) => ({
    id: product.id,
    name: product.name,
    category: product.category,
    type: product.type,
    price_npr: Number(product.price),
    stock: Number(product.stock),
    seller: product.seller_name,
    location: product.location,
    rating: Number(product.rating),
    description: product.description,
  }))

  const response = await fetch('https://api.openai.com/v1/responses', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: OPENAI_MODEL,
      input: [
        {
          role: 'system',
          content: 'You are a NepShip marketplace recommendation assistant. Recommend only products from the provided catalog. Understand natural-language shopping intent, gift recipients, occasions, category hints, and NPR budgets. If the user gives a budget, prefer products at or below that budget.',
        },
        {
          role: 'user',
          content: JSON.stringify({ query, products: catalog }),
        },
      ],
      text: {
        format: {
          type: 'json_schema',
          name: 'nepship_product_recommendations',
          strict: true,
          schema: {
            type: 'object',
            additionalProperties: false,
            properties: {
              interpreted_intent: { type: 'string' },
              recommendations: {
                type: 'array',
                minItems: 0,
                maxItems: 6,
                items: {
                  type: 'object',
                  additionalProperties: false,
                  properties: {
                    id: { type: 'string' },
                    reason: { type: 'string' },
                    confidence: { type: 'number' },
                  },
                  required: ['id', 'reason', 'confidence'],
                },
              },
            },
            required: ['interpreted_intent', 'recommendations'],
          },
        },
      },
    }),
  })

  if (!response.ok) {
    console.error('OpenAI recommendation failed', await response.text())
    return null
  }

  return parseOpenAiOutput(await response.json())
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (req.method !== 'POST') return jsonResponse({ error: 'Method not allowed' }, 405)

  const supabaseUrl = Deno.env.get('SUPABASE_URL')
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')

  if (!supabaseUrl || !serviceRoleKey) {
    return jsonResponse({ error: 'Missing Supabase Edge Function environment variables' }, 500)
  }

  const body = await req.json()
  const query = normalizeQuery(body.query)

  if (!query) return jsonResponse({ products: [], recommendations: [], source: 'empty' })

  const supabase = createClient(supabaseUrl, serviceRoleKey)
  const { data, error } = await supabase
    .from('products')
    .select('id, name, slug, category, type, price, stock, description, image_url, seller_name, location, rating, views, status, created_at, seller_id, image_path')
    .eq('status', 'Active')
    .gt('stock', 0)
    .order('views', { ascending: false })
    .limit(80)

  if (error) return jsonResponse({ error: error.message }, 500)

  const products = (data || []) as Product[]
  const openAiResult = await askOpenAi(query, products)
  const recommendations = openAiResult?.recommendations?.length
    ? openAiResult.recommendations
    : fallbackRecommend(query, products)
  const recommendationById = new Map(recommendations.map((item: { id: string; reason: string; confidence: number }) => [item.id, item]))
  const orderedProducts = recommendations
    .map((item: { id: string }) => products.find((product) => product.id === item.id))
    .filter(Boolean)

  return jsonResponse({
    interpreted_intent: openAiResult?.interpreted_intent || query,
    source: openAiResult?.recommendations?.length ? 'openai' : 'fallback',
    recommendations,
    products: orderedProducts.map((product) => ({
      ...product,
      recommendation_reason: recommendationById.get(product.id)?.reason,
      recommendation_confidence: recommendationById.get(product.id)?.confidence,
    })),
  })
})
