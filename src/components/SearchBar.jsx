import { Search } from 'lucide-react'

export default function SearchBar({ value, onChange, onSubmit, placeholder = 'Search local products...' }) {
  return (
    <form className="flex w-full flex-col gap-3 sm:flex-row" onSubmit={onSubmit}>
      <label className="relative flex-1">
        <span className="sr-only">Search products</span>
        <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-stone-400" aria-hidden="true" />
        <input
          className="min-h-12 w-full rounded-lg border border-stone-200 bg-white py-3 pl-12 pr-4 text-base text-stone-900 outline-none transition-all duration-300 ease-out focus:border-red-700 focus:ring-2 focus:ring-red-100"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          type="search"
        />
      </label>
      <button className="min-h-12 rounded-lg bg-red-800 px-5 font-semibold text-white shadow-sm transition-all duration-300 ease-out hover:-translate-y-0.5 hover:bg-red-900 hover:shadow-md active:translate-y-0 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-700 focus-visible:ring-offset-2" type="submit">
        Search
      </button>
    </form>
  )
}
