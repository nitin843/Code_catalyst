import { products as fallbackProducts } from '../data/products.js'
import { supabase } from '../lib/supabase.js'

const PRODUCT_IMAGE_BUCKET = 'product-images'

const slugify = (value) => value
  .toLowerCase()
  .trim()
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-+|-+$/g, '')

export const normalizeProduct = (row) => ({
  id: row.id,
  slug: row.slug,
  name: row.name,
  category: row.category,
  type: row.type,
  price: Number(row.price),
  sellerId: row.seller_id || `seed-${row.slug}`,
  sellerName: row.seller_name,
  location: row.location,
  rating: Number(row.rating),
  stock: Number(row.stock),
  views: Number(row.views || 0),
  status: row.status,
  image: row.image_url,
  imagePath: row.image_path,
  description: row.description,
  sellerDescription: row.seller_description || '',
  subcategory: row.subcategory || '',
  materials: row.materials || [],
  tags: row.tags || [],
  originPlace: row.origin_place || '',
  originCountry: row.origin_country || 'Nepal',
  productionTime: row.production_time || '',
  createdAt: row.created_at,
})

const normalizeRows = (rows) => rows.map(normalizeProduct)

const normalizeFallback = (product) => ({
  ...product,
  rating: Number(product.rating),
  price: Number(product.price),
  stock: Number(product.stock),
  views: Number(product.views || 0),
})

const fallbackBySlug = (slug) => fallbackProducts.find((product) => product.slug === slug)

const parseList = (value) => {
  if (Array.isArray(value)) return value.map(String).map((item) => item.trim()).filter(Boolean)

  return String(value || '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
}

export const fetchProducts = async () => {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('status', 'Active')
    .order('created_at', { ascending: false })

  if (error) {
    console.warn('Using fallback products because Supabase products failed to load:', error.message)
    return fallbackProducts.map(normalizeFallback)
  }

  return normalizeRows(data || [])
}

export const getMarketplaceStats = async () => {
  const products = await fetchProducts()
  const activeSellerNames = new Set(products.map((product) => product.sellerName).filter(Boolean))
  const activeDistricts = new Set(products.map((product) => product.location).filter(Boolean))
  const ratings = products.map((product) => Number(product.rating)).filter((rating) => Number.isFinite(rating) && rating > 0)
  const averageRating = ratings.length > 0
    ? ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length
    : 0

  return {
    sellers: activeSellerNames.size,
    products: products.length,
    districts: activeDistricts.size,
    averageRating,
  }
}

export const fetchSellerProducts = async (sellerId) => {
  if (!sellerId) return []

  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('seller_id', sellerId)
    .order('created_at', { ascending: false })

  if (error) throw new Error(error.message)

  return normalizeRows(data || [])
}

export const fetchProductBySlug = async (slug) => {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('slug', slug)
    .maybeSingle()

  if (error) {
    const fallback = fallbackBySlug(slug)
    if (fallback) return normalizeFallback(fallback)
    throw new Error(error.message)
  }

  if (!data) return null

  return normalizeProduct(data)
}

export const fetchRelatedProducts = async (product) => {
  if (!product) return []

  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('status', 'Active')
    .eq('category', product.category)
    .neq('slug', product.slug)
    .limit(3)

  if (error) {
    return fallbackProducts
      .filter((item) => item.category === product.category && item.slug !== product.slug)
      .slice(0, 3)
      .map(normalizeFallback)
  }

  return normalizeRows(data || [])
}

const uploadProductImage = async (file, userId) => {
  if (!file) throw new Error('Please upload a product image.')

  const extension = file.name.split('.').pop()?.toLowerCase() || 'jpg'
  const safeName = slugify(file.name.replace(/\.[^.]+$/, '')) || 'product'
  const path = `${userId}/${crypto.randomUUID()}-${safeName}.${extension}`

  const { error } = await supabase.storage
    .from(PRODUCT_IMAGE_BUCKET)
    .upload(path, file, {
      cacheControl: '3600',
      contentType: file.type,
      upsert: false,
    })

  if (error) throw new Error(error.message)

  const { data } = supabase.storage.from(PRODUCT_IMAGE_BUCKET).getPublicUrl(path)

  return {
    path,
    publicUrl: data.publicUrl,
  }
}

export const createSellerProduct = async ({ values, user }) => {
  if (!user?.id) throw new Error('Please sign in as a seller before adding products.')

  const price = Number(values.price)
  const stock = Number(values.stock)

  if (!Number.isFinite(price) || price < 0) throw new Error('Please enter a valid product price.')
  if (!Number.isInteger(stock) || stock < 0) throw new Error('Please enter a valid stock quantity.')

  const image = await uploadProductImage(values.imageFile, user.id)
  const slugBase = slugify(values.name)
  const slug = `${slugBase || 'product'}-${crypto.randomUUID().slice(0, 8)}`

  const { data, error } = await supabase
    .from('products')
    .insert({
      seller_id: user.id,
      name: values.name,
      slug,
      category: values.category,
      type: values.type,
      price,
      stock,
      description: values.description,
      seller_description: values.sellerDescription,
      subcategory: values.subcategory,
      materials: parseList(values.materials),
      tags: parseList(values.tags),
      origin_place: values.originPlace || null,
      origin_country: 'Nepal',
      production_time: values.productionTime || null,
      image_url: image.publicUrl,
      image_path: image.path,
      seller_name: user.shopName || user.name || user.email,
      location: user.location || values.location || 'Nepal',
      status: 'Active',
    })
    .select('*')
    .single()

  if (error) {
    await supabase.storage.from(PRODUCT_IMAGE_BUCKET).remove([image.path])
    throw new Error(error.message)
  }

  return normalizeProduct(data)
}

export const deleteSellerProduct = async (product) => {
  const { error } = await supabase
    .from('products')
    .delete()
    .eq('id', product.id)

  if (error) throw new Error(error.message)

  if (product.imagePath) {
    await supabase.storage.from(PRODUCT_IMAGE_BUCKET).remove([product.imagePath])
  }
}
