import { listingCategories } from '../data/listingCategories.js'
import { supabase } from '../lib/supabase.js'

const FRIENDLY_ERROR = 'We could not generate the listing. Please check the product details and try again.'

const readFileAsDataUrl = (file) => new Promise((resolve, reject) => {
  if (!file) {
    resolve(null)
    return
  }

  const reader = new FileReader()
  reader.onload = () => resolve(reader.result)
  reader.onerror = () => reject(new Error(FRIENDLY_ERROR))
  reader.readAsDataURL(file)
})

const asArray = (value) => Array.isArray(value) ? value.filter(Boolean).map(String) : []

const validateGeneratedListing = (listing) => {
  if (!listing || typeof listing !== 'object') throw new Error(FRIENDLY_ERROR)

  const primary = listing.category?.primary
  const subcategory = listing.category?.subcategory
  const matchingCategory = listingCategories.find((category) => category.primary === primary)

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
      place: listing.origin?.place ? String(listing.origin.place).trim() : '',
      country: 'Nepal',
    },
    production_time: listing.production_time ? String(listing.production_time).trim() : '',
    clarification_needed: asArray(listing.clarification_needed),
  }
}

export const generateListingWithAi = async ({ imageFile, sellerDescription }) => {
  try {
    const imageDataUrl = await readFileAsDataUrl(imageFile)
    const { data, error } = await supabase.functions.invoke('generate-listing', {
      body: {
        image_data_url: imageDataUrl,
        seller_description: sellerDescription,
        categories: listingCategories,
      },
    })

    if (error) throw new Error(FRIENDLY_ERROR)

    return {
      listing: validateGeneratedListing(data.listing),
      source: data.source || 'openai',
      warning: data.warning || '',
    }
  } catch {
    throw new Error(FRIENDLY_ERROR)
  }
}
