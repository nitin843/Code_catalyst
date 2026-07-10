import { products } from '../data/products.js'
import { fetchProducts } from './productApi.js'

const DAILY_CACHE_KEY = 'nepship-product-of-day'
const CLICK_CACHE_KEY = 'nepship-local-product-clicks'

export const getTodayKey = () => {
  const today = new Date()
  const year = today.getFullYear()
  const month = String(today.getMonth() + 1).padStart(2, '0')
  const day = String(today.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

const safeReadJson = (key, fallback) => {
  if (typeof window === 'undefined') return fallback

  try {
    return JSON.parse(window.localStorage.getItem(key) || JSON.stringify(fallback))
  } catch {
    window.localStorage.removeItem(key)
    return fallback
  }
}

const getStoredClicks = () => safeReadJson(CLICK_CACHE_KEY, {})

export const recordLocalProductClick = (id) => {
  if (typeof window === 'undefined') return

  const clicks = getStoredClicks()
  const key = String(id)

  clicks[key] = (clicks[key] || 0) + 1
  window.localStorage.setItem(CLICK_CACHE_KEY, JSON.stringify(clicks))
}

const scoreLocalProduct = (product, clicks) => {
  const clickScore = (clicks[String(product.id)] || 0) * 1000
  const viewScore = product.views || 0
  const ratingScore = product.rating * 100
  const stockScore = product.stock || 0

  return Math.round(clickScore + viewScore + ratingScore + stockScore)
}

const formatPrice = (product, formatNpr, formatUsd, currencyError) => ({
  npr: formatNpr ? formatNpr(product.price) : `NPR ${product.price.toLocaleString('en-NP')}`,
  usd: formatUsd?.(product.price) ? `${formatUsd(product.price)} USD` : currencyError || 'Loading USD...',
})

const toLocalListing = (product, priceTools, clicks) => ({
  id: product.id,
  source: 'local',
  name: product.name,
  category: product.category,
  price: formatPrice(product, priceTools.formatNpr, priceTools.formatUsd, priceTools.currencyError),
  seller: product.sellerName,
  location: product.location,
  rating: product.rating.toFixed(1),
  image: product.image,
  views: scoreLocalProduct(product, clicks),
  to: `/products/${product.slug}`,
})

export const fetchLocalProducts = async ({ signal } = {}) => {
  if (signal?.aborted) {
    throw new DOMException('Request aborted', 'AbortError')
  }

  const liveProducts = await fetchProducts()

  if (signal?.aborted) {
    throw new DOMException('Request aborted', 'AbortError')
  }

  return liveProducts
}

export const getFallbackProductOfDay = (priceTools = {}) => {
  const clicks = getStoredClicks()
  const listings = [...products]
    .sort((first, second) => scoreLocalProduct(second, clicks) - scoreLocalProduct(first, clicks))
    .map((product) => toLocalListing(product, priceTools, clicks))

  return {
    featured: listings[0],
    topPicks: listings.slice(1, 4),
    status: 'local',
  }
}

export const fetchProductOfDay = async ({ signal, ...priceTools }) => {
  const localProducts = await fetchLocalProducts({ signal })
  const clicks = getStoredClicks()
  const sortedProducts = [...localProducts].sort((first, second) => scoreLocalProduct(second, clicks) - scoreLocalProduct(first, clicks))
  const today = getTodayKey()
  const cachedProduct = safeReadJson(DAILY_CACHE_KEY, null)
  const cachedMatch = cachedProduct?.date === today && cachedProduct?.source === 'local'
    ? sortedProducts.find((product) => product.id === cachedProduct.id)
    : null
  const productOfDay = cachedMatch || sortedProducts[0]

  if (typeof window !== 'undefined') {
    window.localStorage.setItem(DAILY_CACHE_KEY, JSON.stringify({ date: today, id: productOfDay.id, source: 'local' }))
  }

  return {
    featured: toLocalListing(productOfDay, priceTools, clicks),
    topPicks: sortedProducts
      .filter((product) => product.id !== productOfDay.id)
      .slice(0, 3)
      .map((product) => toLocalListing(product, priceTools, clicks)),
    status: 'local',
  }
}
