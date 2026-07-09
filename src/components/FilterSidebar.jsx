import { categories } from '../data/categories.js'
import { locations, productTypes } from '../data/products.js'

export default function FilterSidebar({ filters, onChange, onClear }) {
  const update = (key, value) => onChange({ ...filters, [key]: value })

  return (
    <aside className="rounded-lg border border-stone-200 bg-white p-5 shadow-sm lg:sticky lg:top-24">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-lg font-bold text-stone-950">Filters</h2>
        <button className="min-h-11 rounded-lg px-3 text-sm font-semibold text-red-800 hover:bg-red-50" onClick={onClear} type="button">
          Clear
        </button>
      </div>
      <div className="mt-5 space-y-5">
        <label className="block">
          <span className="text-sm font-semibold text-stone-700">Category</span>
          <select className="mt-2 min-h-11 w-full rounded-lg border border-stone-200 bg-white px-3 text-stone-900 outline-none focus:border-red-700 focus:ring-2 focus:ring-red-100" value={filters.category} onChange={(event) => update('category', event.target.value)}>
            <option value="">All categories</option>
            {categories.map((category) => (
              <option key={category.id} value={category.name}>{category.name}</option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="text-sm font-semibold text-stone-700">Price range</span>
          <select className="mt-2 min-h-11 w-full rounded-lg border border-stone-200 bg-white px-3 text-stone-900 outline-none focus:border-red-700 focus:ring-2 focus:ring-red-100" value={filters.priceRange} onChange={(event) => update('priceRange', event.target.value)}>
            <option value="">Any price</option>
            <option value="0-1000">Under NPR 1,000</option>
            <option value="1000-2500">NPR 1,000 - 2,500</option>
            <option value="2500-999999">Above NPR 2,500</option>
          </select>
        </label>
        <label className="block">
          <span className="text-sm font-semibold text-stone-700">Location</span>
          <select className="mt-2 min-h-11 w-full rounded-lg border border-stone-200 bg-white px-3 text-stone-900 outline-none focus:border-red-700 focus:ring-2 focus:ring-red-100" value={filters.location} onChange={(event) => update('location', event.target.value)}>
            <option value="">All Nepal</option>
            {locations.map((location) => (
              <option key={location} value={location}>{location}</option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="text-sm font-semibold text-stone-700">Product type</span>
          <select className="mt-2 min-h-11 w-full rounded-lg border border-stone-200 bg-white px-3 text-stone-900 outline-none focus:border-red-700 focus:ring-2 focus:ring-red-100" value={filters.type} onChange={(event) => update('type', event.target.value)}>
            <option value="">All types</option>
            {productTypes.map((type) => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </label>
      </div>
    </aside>
  )
}
