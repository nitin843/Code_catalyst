import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import EmptyState from '../components/EmptyState.jsx'
import FilterSidebar from '../components/FilterSidebar.jsx'
import ProductCard from '../components/ProductCard.jsx'
import SearchBar from '../components/SearchBar.jsx'
import SectionTitle from '../components/SectionTitle.jsx'
import { fetchProducts } from '../services/productApi.js'
import { getProductRecommendations } from '../services/recommendationApi.js'

const initialFilters = { category: '', priceRange: '', location: '', type: '' }
const intentSearchPattern = /\b(gift|recommend|suggest|under|below|less than|budget|for my|for me|mom|mother|dad|father|friend|wife|husband|brother|sister|ruppees|rupees|npr|rs)\b/i

export default function Marketplace() {
  const [params] = useSearchParams()
  const [search, setSearch] = useState(params.get('search') || '')
  const [filters, setFilters] = useState(initialFilters)
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [aiResult, setAiResult] = useState({ products: [], interpretedIntent: '', source: 'empty' })
  const [aiLoading, setAiLoading] = useState(false)
  const [aiError, setAiError] = useState('')

  useEffect(() => {
    let mounted = true

    setLoading(true)
    fetchProducts()
      .then((items) => {
        if (!mounted) return
        setProducts(items)
        setLoadError('')
      })
      .catch((error) => {
        if (!mounted) return
        setLoadError(error.message || 'Unable to load products.')
      })
      .finally(() => {
        if (mounted) setLoading(false)
      })

    return () => {
      mounted = false
    }
  }, [])

  useEffect(() => {
    const trimmedSearch = search.trim()

    if (trimmedSearch.length < 4) {
      setAiResult({ products: [], interpretedIntent: '', source: 'empty' })
      setAiError('')
      setAiLoading(false)
      return undefined
    }

    const timeoutId = window.setTimeout(() => {
      setAiLoading(true)
      setAiError('')
      getProductRecommendations({ query: trimmedSearch })
        .then(setAiResult)
        .catch((error) => {
          setAiResult({ products: [], interpretedIntent: '', source: 'empty' })
          setAiError(error.message || 'Unable to load AI recommendations.')
        })
        .finally(() => setAiLoading(false))
    }, 500)

    return () => window.clearTimeout(timeoutId)
  }, [search])

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesSearch = [product.name, product.description, product.sellerName, product.location]
        .join(' ')
        .toLowerCase()
        .includes(search.toLowerCase())
      const matchesCategory = !filters.category || product.category === filters.category
      const matchesLocation = !filters.location || product.location === filters.location
      const matchesType = !filters.type || product.type === filters.type
      const matchesPrice = !filters.priceRange || (() => {
        const [min, max] = filters.priceRange.split('-').map(Number)
        return product.price >= min && product.price <= max
      })()

      return matchesSearch && matchesCategory && matchesLocation && matchesType && matchesPrice
    })
  }, [filters, products, search])

  const shouldUseAiResults = search.trim().length >= 4
    && aiResult.products.length > 0
    && (filteredProducts.length === 0 || intentSearchPattern.test(search))
  const visibleProducts = shouldUseAiResults ? aiResult.products : filteredProducts
  const resultLabel = shouldUseAiResults ? 'AI recommended products' : 'products found'

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <SectionTitle eyebrow="Marketplace" title="Browse local Nepali products" description="Search and filter products by category, price, product type, and seller location." />
      <div className="mb-6">
        <SearchBar value={search} onChange={setSearch} onSubmit={(event) => event.preventDefault()} />
      </div>
      <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
        <FilterSidebar filters={filters} onChange={setFilters} onClear={() => setFilters(initialFilters)} />
        <div>
          <div className="mb-4 flex items-center justify-between gap-4">
            <p className="text-sm font-semibold text-stone-600">{visibleProducts.length} {resultLabel}</p>
            <p className="text-sm text-stone-500">Prices shown in NPR and live USD</p>
          </div>
          {search.trim().length >= 4 && (
            <div className="mb-4 rounded-lg border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-900">
              {aiLoading ? (
                <p className="font-semibold">Finding intent-aware recommendations...</p>
              ) : shouldUseAiResults ? (
                <p><span className="font-bold">AI match:</span> {aiResult.interpretedIntent}</p>
              ) : aiError ? (
                <p className="font-semibold">{aiError}</p>
              ) : (
                <p><span className="font-bold">Tip:</span> Try natural language like “gift for my mom under 2000 rupees”.</p>
              )}
            </div>
          )}
          {loading ? (
            <p className="rounded-lg border border-stone-200 bg-white p-5 text-sm font-semibold text-stone-600 shadow-sm">Loading products...</p>
          ) : loadError ? (
            <p className="rounded-lg border border-red-100 bg-red-50 p-5 text-sm font-semibold text-red-800">{loadError}</p>
          ) : visibleProducts.length > 0 ? (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {visibleProducts.map((product) => <ProductCard key={product.id} product={product} />)}
            </div>
          ) : (
            <EmptyState title="No products match your filters" message="Try a natural-language request like a budget, recipient, or occasion." />
          )}
        </div>
      </div>
    </section>
  )
}
