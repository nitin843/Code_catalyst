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
}

type ChatMessage = {
  role: 'user' | 'assistant'
  content: string
}

type MarketplaceStats = {
  activeProductCount: number
  activeSellerCount: number
  registeredSellerCount: number | null
  categories: string[]
  locations: string[]
  sellerNames: string[]
}

const OPENAI_MODEL = Deno.env.get('OPENAI_MODEL') || 'gpt-4.1-mini'

const buyerFaqs = [
  {
    id: 'payment',
    patterns: [/\b(payment|pay|cash|cod|cash on delivery|online payment|esewa|khalti|card)\b/],
    answer: 'NepShip currently supports checkout details for seller coordination, with cash on delivery as the safest default flow. Online payment options can be connected when a payment gateway is enabled.',
  },
  {
    id: 'delivery',
    patterns: [/\b(delivery|deliver|shipping|ship|arrive|arrival|when.*get|how long)\b/],
    answer: 'Delivery depends on the seller location and buyer address. During checkout, add your phone number and full delivery address so the seller or NepShip team can coordinate delivery details.',
  },
  {
    id: 'returns',
    patterns: [/\b(return|refund|exchange|replace|damaged|wrong item|cancel)\b/],
    answer: 'For returns, exchanges, damaged items, or cancellations, contact the seller as soon as possible with your order details and product photos if needed. The seller can confirm the best resolution based on the product condition.',
  },
  {
    id: 'authenticity',
    patterns: [/\b(original|authentic|real|genuine|verified|trust|safe|quality)\b/],
    answer: 'NepShip highlights local sellers and product details so buyers can review seller names, locations, ratings, photos, stock, and descriptions before ordering.',
  },
  {
    id: 'contact_seller',
    patterns: [/\b(contact|talk to|message|ask)\s+(?:a\s+|the\s+)?seller\b|\bseller\s+(?:phone|contact|message)\b/],
    answer: 'Open any product page and use the Contact Seller action to reach the seller about size, material, availability, customization, or delivery questions.',
  },
  {
    id: 'order_status',
    patterns: [/\b(order status|track|tracking|where is my order|my order|order history)\b/],
    answer: 'Signed-in buyers can view their dashboard for saved products and order history. If you just placed an order, keep the order number shown after checkout for follow-up.',
  },
  {
    id: 'signup',
    patterns: [/\b(sign up|signup|create account|login|log in|sign in|account)\b/],
    answer: 'Buyers can create an account from Buyer Sign Up, while sellers should use Seller Sign Up. Seller accounts can upload products from the seller dashboard after signing in.',
  },
  {
    id: 'seller_upload',
    patterns: [/\b(upload product|add product|sell product|become seller|start selling|seller dashboard)\b/],
    answer: 'To sell on NepShip, create a seller account, sign in, open the seller dashboard, and upload your product name, price, category, stock, description, and image.',
  },
  {
    id: 'price_currency',
    patterns: [/\b(usd|dollar|currency|exchange|npr|rupees|price)\b/],
    answer: 'Product prices are shown in NPR with live USD estimates where available. The USD estimate is only for convenience; NepShip product pricing is based on NPR.',
  },
  {
    id: 'customization',
    patterns: [/\b(custom|customize|size|color|material|made to order)\b/],
    answer: 'For customization, size, color, material, or made-to-order requests, open the product detail page and contact the seller directly before ordering.',
  },
]

const cleanMessages = (messages: unknown): ChatMessage[] => {
  if (!Array.isArray(messages)) return []

  return messages
    .slice(-8)
    .map((message) => ({
      role: message?.role === 'assistant' ? 'assistant' : 'user',
      content: String(message?.content || '').trim().slice(0, 800),
    }))
    .filter((message) => message.content)
}

const parseBudget = (query: string) => {
  const normalized = query.toLowerCase().replace(/,/g, '')
  const budgetMatch = normalized.match(/(?:under|below|less than|within|max|maximum|budget|upto|up to)\s*(?:npr|rs|रु|रुपैया|rupees|ruppees)?\s*(\d{2,7})/)
    || normalized.match(/(\d{2,7})\s*(?:npr|rs|रु|रुपैया|rupees|ruppees)/)

  return budgetMatch ? Number(budgetMatch[1]) : null
}

const getTokens = (query: string) => query
  .toLowerCase()
  .replace(/[^a-z0-9\s]/g, ' ')
  .split(/\s+/)
  .filter((token) => token.length > 2 && !['want', 'need', 'gift', 'under', 'below', 'less', 'than', 'with', 'for', 'the', 'and', 'ruppees', 'rupees', 'npr'].includes(token))

const scoreProducts = (query: string, products: Product[]) => {
  const lowerQuery = query.toLowerCase()
  const budget = parseBudget(query)
  const tokens = getTokens(query)

  return products
    .map((product) => {
      const searchable = `${product.name} ${product.category} ${product.type} ${product.description} ${product.seller_name} ${product.location}`.toLowerCase()
      const tokenScore = tokens.reduce((score, token) => score + (searchable.includes(token) ? 6 : 0), 0)
      const giftScore = /\b(gift|present|mom|mother|aama|ama|dad|father|friend|wife|husband)\b/.test(lowerQuery)
        ? ['Jewelry', 'Traditional Clothing', 'Art & Paintings', 'Home Decor', 'Handmade Crafts'].includes(product.category) ? 14 : 3
        : 0
      const budgetScore = budget == null
        ? 0
        : product.price <= budget
          ? 35
          : -90 - Math.ceil((product.price - budget) / 250)
      const qualityScore = Number(product.rating || 0) * 2 + Math.min(Number(product.views || 0) / 150, 8)

      return {
        product,
        score: tokenScore + giftScore + budgetScore + qualityScore,
      }
    })
    .sort((first, second) => second.score - first.score)
    .filter(({ score }) => score > -30)
    .slice(0, 4)
}

const getMarketplaceStats = (products: Product[], registeredSellerCount: number | null): MarketplaceStats => {
  const sellerNames = [...new Set(products.map((product) => product.seller_name).filter(Boolean))].sort()

  return {
    activeProductCount: products.length,
    activeSellerCount: sellerNames.length,
    registeredSellerCount,
    categories: [...new Set(products.map((product) => product.category).filter(Boolean))].sort(),
    locations: [...new Set(products.map((product) => product.location).filter(Boolean))].sort(),
    sellerNames,
  }
}

const isRecommendationQuestion = (query: string) => {
  const lowerQuery = query.toLowerCase()

  return parseBudget(query) !== null
    || /\b(recommend|suggest|find|show|buy|shop|looking for|gift|present|under|below|budget|cheap|best|product|products|clothing|food|decor|jewelry|organic|handmade|traditional)\b/.test(lowerQuery)
}

const answerBuyerFaq = (query: string) => {
  const lowerQuery = query.toLowerCase()
  const matchedFaq = buyerFaqs.find((faq) => faq.patterns.some((pattern) => pattern.test(lowerQuery)))

  if (!matchedFaq) return null

  return matchedFaq.answer
}

const answerMarketplaceQuestion = (query: string, stats: MarketplaceStats) => {
  const lowerQuery = query.toLowerCase()
  const faqAnswer = answerBuyerFaq(query)

  if (faqAnswer) return faqAnswer

  if (/\b(hi|hello|hey|namaste)\b/.test(lowerQuery) && lowerQuery.length < 30) {
    return 'Namaste. I can answer buyer questions about NepShip, delivery, payment, orders, sellers, categories, and recommend products by budget, recipient, category, or location.'
  }

  if (/\b(how many|number of|count|total)\b.*\bsellers?\b|\bsellers?\b.*\b(how many|number|count|total)\b/.test(lowerQuery)) {
    const registeredText = stats.registeredSellerCount === null
      ? ''
      : ` There are ${stats.registeredSellerCount} registered seller accounts.`

    return `There are ${stats.activeSellerCount} sellers with active products in the marketplace right now.${registeredText}`
  }

  if (/\b(how many|number of|count|total)\b.*\bproducts?\b|\bproducts?\b.*\b(how many|number|count|total)\b/.test(lowerQuery)) {
    return `There are ${stats.activeProductCount} active products available in the marketplace right now.`
  }

  if (/\b(categories|category|types)\b/.test(lowerQuery)) {
    return `NepShip currently has products across these categories: ${stats.categories.join(', ')}.`
  }

  if (/\b(locations|cities|city|where)\b/.test(lowerQuery) && /\b(sellers?|products?|available|from)\b/.test(lowerQuery)) {
    return `Products are currently listed from ${stats.locations.join(', ')}.`
  }

  if (/\b(who|which|list|names?)\b.*\bsellers?\b|\bsellers?\b.*\b(list|names?|who|which)\b/.test(lowerQuery)) {
    return `Active sellers include ${stats.sellerNames.slice(0, 8).join(', ')}${stats.sellerNames.length > 8 ? ', and more' : ''}.`
  }

  if (/\b(what is|about|explain)\b.*\b(nepship|marketplace)\b|\bnepship\b.*\b(what|about)\b/.test(lowerQuery)) {
    return 'NepShip is a marketplace for discovering Nepali local products from sellers, including handmade goods, traditional clothing, organic items, art, food, and home decor.'
  }

  if (/\b(help|what can you do|features)\b/.test(lowerQuery)) {
    return 'I can recommend products, answer buyer questions about delivery, payment, returns, seller contact, order status, marketplace categories, and narrow choices by budget, recipient, location, or product type.'
  }

  return null
}

const fallbackChat = (messages: ChatMessage[], products: Product[], stats: MarketplaceStats) => {
  const latest = messages.at(-1)?.content || ''
  const directAnswer = answerMarketplaceQuestion(latest, stats)

  if (directAnswer && !isRecommendationQuestion(latest)) {
    return {
      reply: directAnswer,
      recommendations: [],
      source: 'fallback',
    }
  }

  if (!isRecommendationQuestion(latest)) {
    return {
      reply: directAnswer || 'I can help with NepShip marketplace questions. Ask me about sellers, products, categories, or tell me what kind of product you want.',
      recommendations: [],
      source: 'fallback',
    }
  }

  const scored = scoreProducts(latest, products)
  const budget = parseBudget(latest)

  if (scored.length === 0) {
    return {
      reply: 'I could not find a strong match yet. Try sharing a budget, recipient, category, or city and I will narrow the marketplace for you.',
      recommendations: [],
      source: 'fallback',
    }
  }

  const recommendations = scored.map(({ product }) => ({
    id: product.id,
    reason: budget && product.price <= budget
      ? `NPR ${Number(product.price).toLocaleString('en-NP')} fits your budget.`
      : `${product.category} from ${product.seller_name} matches your request.`,
  }))
  const names = scored.map(({ product }) => `${product.name} for NPR ${Number(product.price).toLocaleString('en-NP')}`).join(', ')

  return {
    reply: `Here are strong matches from NepShip: ${names}.`,
    recommendations,
    source: 'fallback',
  }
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

const askOpenAi = async (messages: ChatMessage[], products: Product[], stats: MarketplaceStats) => {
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
          content: 'You are NepShip Assistant, a concise buyer support chatbot for a Nepali local-products marketplace. Answer the buyer latest question directly after analyzing intent. Use marketplace_stats for count/list questions. Use buyer_faqs for delivery, payment, returns, order, account, authenticity, seller contact, and customization questions. Use the conversation only as context, but do not repeat the same canned recommendation for unrelated questions. Recommend products only when the buyer asks for product discovery, comparison, gifts, category, location, price, or budget help. Recommend only product IDs from the supplied catalog. Do not invent products, seller counts, checkout status, or policies.',
        },
        {
          role: 'user',
          content: JSON.stringify({
            latest_question: messages.at(-1)?.content || '',
            conversation: messages,
            marketplace_stats: stats,
            buyer_faqs: buyerFaqs.map(({ id, answer }) => ({ id, answer })),
            products: catalog,
          }),
        },
      ],
      text: {
        format: {
          type: 'json_schema',
          name: 'nepship_chatbot_response',
          strict: true,
          schema: {
            type: 'object',
            additionalProperties: false,
            properties: {
              reply: { type: 'string' },
              intent: { type: 'string', enum: ['marketplace_info', 'product_recommendation', 'support', 'greeting', 'other'] },
              recommendations: {
                type: 'array',
                maxItems: 4,
                items: {
                  type: 'object',
                  additionalProperties: false,
                  properties: {
                    id: { type: 'string' },
                    reason: { type: 'string' },
                  },
                  required: ['id', 'reason'],
                },
              },
            },
            required: ['reply', 'intent', 'recommendations'],
          },
        },
      },
    }),
  })

  if (!response.ok) {
    console.error('OpenAI chatbot failed', await response.text())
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
  const messages = cleanMessages(body.messages)

  if (messages.length === 0) {
    return jsonResponse({ reply: 'Tell me what you are looking for and I will recommend NepShip products.', products: [], recommendations: [], source: 'empty' })
  }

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
  const { count: registeredSellerCount } = await supabase
    .from('user_profiles')
    .select('id', { count: 'exact', head: true })
    .eq('role', 'seller')
  const stats = getMarketplaceStats(products, registeredSellerCount)
  const openAiResult = await askOpenAi(messages, products, stats)
  const result = openAiResult?.reply ? { ...openAiResult, source: 'openai' } : fallbackChat(messages, products, stats)
  const recommendationById = new Map((result.recommendations || []).map((item: { id: string; reason: string }) => [item.id, item]))
  const recommendedProducts = (result.recommendations || [])
    .map((item: { id: string }) => products.find((product) => product.id === item.id))
    .filter(Boolean)

  return jsonResponse({
    reply: result.reply,
    source: result.source,
    recommendations: result.recommendations || [],
    products: recommendedProducts.map((product) => ({
      ...product,
      recommendation_reason: recommendationById.get(product.id)?.reason,
    })),
  })
})
