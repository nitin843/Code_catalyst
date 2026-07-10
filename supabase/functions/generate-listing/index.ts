import { corsHeaders, jsonResponse } from '../_shared/cors.ts'

type ListingCategory = {
  primary: string
  subcategories: string[]
}

const OPENAI_MODEL = Deno.env.get('OPENAI_MODEL') || 'gpt-4.1-mini'
const FRIENDLY_ERROR = 'We could not generate the listing. Please check the product details and try again.'

const defaultCategories: ListingCategory[] = [
  { primary: 'Handmade Crafts', subcategories: ['Handwoven Bags', 'Lokta Paper Goods', 'Felt Crafts', 'Handmade Accessories', 'Decorative Crafts'] },
  { primary: 'Traditional Clothing', subcategories: ['Dhaka Wear', 'Pashmina Scarves', 'Shawls', 'Traditional Accessories', 'Cultural Wear'] },
  { primary: 'Jewelry', subcategories: ['Beaded Jewelry', 'Brass Jewelry', 'Silver Jewelry', 'Necklaces', 'Earrings'] },
  { primary: 'Local Food', subcategories: ['Tea', 'Spices', 'Honey', 'Snacks', 'Pantry Goods'] },
  { primary: 'Home Decor', subcategories: ['Pottery', 'Textile Decor', 'Wall Decor', 'Tableware', 'Decorative Objects'] },
  { primary: 'Organic Products', subcategories: ['Organic Food', 'Herbal Products', 'Natural Pantry', 'Farm Products', 'Wellness Goods'] },
  { primary: 'Art & Paintings', subcategories: ['Mithila Art', 'Thangka Art', 'Folk Art', 'Canvas Paintings', 'Traditional Artwork'] },
  { primary: 'Bamboo & Wood Products', subcategories: ['Bamboo Baskets', 'Wooden Masks', 'Carved Decor', 'Kitchenware', 'Storage Products'] },
]

const systemPrompt = `You are NepShip Listing Assistant, an AI that helps local Nepali artisans create accurate and attractive marketplace listings.

Task:
Use the seller's uploaded product image, the seller's spoken or written description, and NepShip's available category list to generate a clear English marketplace listing.

Rules:
- Preserve the product's cultural and geographic identity.
- Understand Nepali in Devanagari, romanized Nepali, English, and mixed language. Examples: "mato ko bhada" means a clay/earthen vessel or pot; "ramro" means good/nice; "haatle baneko" means handmade.
- Translate the seller's meaning naturally into clear English, not word-for-word.
- Use respectful, simple, buyer-friendly English.
- Do not exaggerate quality, origin, materials, production methods, or cultural significance.
- Do not describe a product as authentic, organic, sustainable, antique, certified, or fair-trade unless the seller explicitly states it.
- Use the image only for visible details such as color, shape, pattern, style, and probable product type.
- Never guess hidden materials, dimensions, durability, price, production time, or manufacturing methods.
- If the seller confirms material or origin in Nepali/romanized Nepali, use it. If the image suggests something but the seller does not confirm it, place it in clarification_needed instead of materials.
- Put uncertain or missing details in clarification_needed.
- Preserve culturally specific terms such as Dhaka, Thangka, Pashmina, Mithila, Palpali, or local place names.
- Select categories only from the category list supplied by NepShip.
- Generate 5-8 relevant search tags.
- Avoid keyword stuffing and repeated tags.
- Write a description between 45 and 90 words.
- Return valid JSON only, without Markdown or explanatory text.`

const cleanDescription = (value: unknown) => String(value || '').trim().slice(0, 1800)

const normalizeCategories = (value: unknown): ListingCategory[] => {
  if (!Array.isArray(value)) return defaultCategories

  const categories = value
    .map((item) => ({
      primary: String(item?.primary || '').trim(),
      subcategories: Array.isArray(item?.subcategories) ? item.subcategories.map((subcategory: unknown) => String(subcategory).trim()).filter(Boolean) : [],
    }))
    .filter((item) => item.primary && item.subcategories.length > 0)

  return categories.length > 0 ? categories : defaultCategories
}

const getPrimaryNames = (categories: ListingCategory[]) => categories.map((category) => category.primary)

const getAllSubcategories = (categories: ListingCategory[]) => categories.flatMap((category) => category.subcategories)

const validateImageDataUrl = (value: unknown) => {
  if (!value) return null

  const imageDataUrl = String(value)
  if (!imageDataUrl.startsWith('data:image/')) throw new Error(FRIENDLY_ERROR)
  if (imageDataUrl.length > 7_000_000) throw new Error(FRIENDLY_ERROR)

  return imageDataUrl
}

const parseOpenAiOutput = (data: Record<string, unknown>) => {
  const outputText = typeof data.output_text === 'string'
    ? data.output_text
    : (data.output as Array<{ content?: Array<{ type?: string; text?: string }> }> | undefined)
      ?.flatMap((item) => item.content || [])
      ?.find((content) => content.type === 'output_text' && typeof content.text === 'string')
      ?.text

  if (!outputText) throw new Error(FRIENDLY_ERROR)

  return JSON.parse(outputText)
}

const asArray = (value: unknown) => Array.isArray(value) ? value.filter(Boolean).map(String) : []

const dedupe = (items: string[]) => [...new Set(items.map((item) => item.trim()).filter(Boolean))]

const hasAny = (value: string, patterns: RegExp[]) => patterns.some((pattern) => pattern.test(value))

const localFallbackListing = (sellerDescription: string, imageDataUrl: string | null, categories: ListingCategory[]) => {
  const lower = sellerDescription.toLowerCase()
  const hasImage = Boolean(imageDataUrl)
  const isClay = hasAny(lower, [/\bmato\b/, /\bmatoko\b/, /\bclay\b/, /\bearthen\b/, /\bpot\b/, /\bbhada\b/, /\bbhadda\b/])
  const isBag = hasAny(lower, [/\bjhola\b/, /\bbag\b/, /\bshoulder\b/])
  const isDhaka = hasAny(lower, [/\bdhaka\b/, /ढाका/])
  const isPashmina = hasAny(lower, [/\bpashmina\b/, /पश्मिना/])
  const isMithila = hasAny(lower, [/\bmithila\b/, /मिथिला/])
  const primary = isClay
    ? 'Home Decor'
    : isBag
      ? 'Handmade Crafts'
      : isPashmina || isDhaka
        ? 'Traditional Clothing'
        : isMithila
          ? 'Art & Paintings'
          : categories[0].primary
  const subcategories = categories.find((category) => category.primary === primary)?.subcategories || categories[0].subcategories
  const subcategory = isClay
    ? 'Pottery'
    : isBag
      ? 'Handwoven Bags'
      : isPashmina
        ? 'Pashmina Scarves'
        : isDhaka
          ? 'Dhaka Wear'
          : isMithila
            ? 'Mithila Art'
            : subcategories[0]
  const title = isClay
    ? 'Clay Pottery Vessel'
    : isBag && isDhaka
      ? 'Dhaka Handmade Shoulder Bag'
      : isBag
        ? 'Handmade Nepali Bag'
        : isPashmina
          ? 'Pashmina Scarf'
          : isMithila
            ? 'Mithila Art Painting'
            : 'Local Nepali Handmade Product'
  const materials = isClay ? ['Clay'] : isDhaka ? ['Dhaka fabric'] : []
  const tags = dedupe([
    isClay ? 'clay pottery' : '',
    isClay ? 'earthen vessel' : '',
    isBag ? 'handmade bag' : '',
    isDhaka ? 'Dhaka' : '',
    isPashmina ? 'pashmina' : '',
    isMithila ? 'Mithila art' : '',
    'Nepali local product',
    'artisan made',
    primary.toLowerCase(),
  ]).slice(0, 8)
  const visiblePhrase = hasImage ? ' The uploaded image should be reviewed for visible shape, color, and style before publishing.' : ''
  const description = isClay
    ? `A clay pottery vessel described by the seller as "mato ko bhada." This local Nepali product can be presented as an earthen pot or vessel for buyers interested in handmade-style home and kitchen pieces.${visiblePhrase} Add any confirmed size, finish, and usage details before publishing.`
    : `A local Nepali product based on the seller's description. The listing has been translated into simple buyer-friendly English while keeping unconfirmed details out of the final claim.${visiblePhrase} Add confirmed materials, origin, size, and production details for a stronger listing.`

  return {
    title,
    category: { primary, subcategory },
    materials,
    description,
    tags,
    origin: {
      place: null,
      country: 'Nepal',
    },
    production_time: null,
    clarification_needed: [
      'Exact product dimensions',
      'Confirmed place of origin',
      'Confirmed production time',
      ...(materials.length === 0 ? ['Confirmed materials'] : []),
      ...(hasImage ? ['Visible color and finish from the image'] : ['Product image']),
    ],
  }
}

const validateListing = (listing: Record<string, unknown>, categories: ListingCategory[]) => {
  const category = listing.category as { primary?: string; subcategory?: string } | undefined
  const primary = String(category?.primary || '').trim()
  const subcategory = String(category?.subcategory || '').trim()
  const matchingCategory = categories.find((item) => item.primary === primary)

  if (!matchingCategory || !matchingCategory.subcategories.includes(subcategory)) {
    throw new Error(FRIENDLY_ERROR)
  }

  return {
    title: String(listing.title || '').trim(),
    category: {
      primary,
      subcategory,
    },
    materials: asArray(listing.materials),
    description: String(listing.description || '').trim(),
    tags: asArray(listing.tags).slice(0, 8),
    origin: {
      place: (listing.origin as { place?: string | null } | undefined)?.place || null,
      country: 'Nepal',
    },
    production_time: listing.production_time ? String(listing.production_time) : null,
    clarification_needed: asArray(listing.clarification_needed),
  }
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (req.method !== 'POST') return jsonResponse({ error: 'Method not allowed' }, 405)

  try {
    const apiKey = Deno.env.get('OPENAI_API_KEY')

    const body = await req.json()
    const sellerDescription = cleanDescription(body.seller_description)
    const imageDataUrl = validateImageDataUrl(body.image_data_url)
    const categories = normalizeCategories(body.categories)

    if (!sellerDescription && !imageDataUrl) {
      return jsonResponse({ error: FRIENDLY_ERROR }, 400)
    }

    if (!apiKey) {
      return jsonResponse({
        listing: localFallbackListing(sellerDescription, imageDataUrl, categories),
        source: 'fallback',
        warning: 'OpenAI API key is not configured. Add OPENAI_API_KEY in Supabase secrets for image analysis.',
      })
    }

    const userContent: Array<Record<string, unknown>> = [
      {
        type: 'input_text',
        text: JSON.stringify({
          seller_description: sellerDescription,
          available_categories: categories,
          instruction: 'Analyze the uploaded image together with the seller description.',
        }),
      },
    ]

    if (imageDataUrl) {
      userContent.push({
        type: 'input_image',
        image_url: imageDataUrl,
      })
    }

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
            content: systemPrompt,
          },
          {
            role: 'user',
            content: userContent,
          },
        ],
        text: {
          format: {
            type: 'json_schema',
            name: 'nepship_listing',
            strict: true,
            schema: {
              type: 'object',
              additionalProperties: false,
              properties: {
                title: { type: 'string' },
                category: {
                  type: 'object',
                  additionalProperties: false,
                  properties: {
                    primary: { type: 'string', enum: getPrimaryNames(categories) },
                    subcategory: { type: 'string', enum: getAllSubcategories(categories) },
                  },
                  required: ['primary', 'subcategory'],
                },
                materials: {
                  type: 'array',
                  items: { type: 'string' },
                },
                description: { type: 'string' },
                tags: {
                  type: 'array',
                  minItems: 5,
                  maxItems: 8,
                  items: { type: 'string' },
                },
                origin: {
                  type: 'object',
                  additionalProperties: false,
                  properties: {
                    place: { type: ['string', 'null'] },
                    country: { type: 'string', enum: ['Nepal'] },
                  },
                  required: ['place', 'country'],
                },
                production_time: { type: ['string', 'null'] },
                clarification_needed: {
                  type: 'array',
                  items: { type: 'string' },
                },
              },
              required: ['title', 'category', 'materials', 'description', 'tags', 'origin', 'production_time', 'clarification_needed'],
            },
          },
        },
      }),
    })

    if (!response.ok) {
      console.error('OpenAI listing generation failed', await response.text())
      return jsonResponse({ error: FRIENDLY_ERROR }, 502)
    }

    const listing = validateListing(parseOpenAiOutput(await response.json()), categories)

    return jsonResponse({ listing, source: 'openai' })
  } catch (error) {
    console.error('Listing generation failed', error)
    return jsonResponse({ error: FRIENDLY_ERROR }, 400)
  }
})
