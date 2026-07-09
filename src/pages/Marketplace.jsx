import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import EmptyState from '../components/EmptyState.jsx'
import FilterSidebar from '../components/FilterSidebar.jsx'
import ProductCard from '../components/ProductCard.jsx'
import SearchBar from '../components/SearchBar.jsx'
import SectionTitle from '../components/SectionTitle.jsx'
import { products } from '../data/products.js'

const initialFilters = { category: '', priceRange: '', location: '', type: '' }

export default function Marketplace() {
  const [params] = useSearchParams()
  const [search, setSearch] = useState(params.get('search') || '')
  const [filters, setFilters] = useState(initialFilters)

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
  }, [filters, search])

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
            <p className="text-sm font-semibold text-stone-600">{filteredProducts.length} products found</p>
            <p className="text-sm text-stone-500">Prices shown in NPR and live USD</p>
          </div>
          {filteredProducts.length > 0 ? (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {filteredProducts.map((product) => <ProductCard key={product.id} product={product} />)}
            </div>
          ) : (
            <EmptyState title="No products match your filters" message="Try clearing a filter or searching for another local product." />
          )}
        </div>
      </div>
    </section>
  )
}
