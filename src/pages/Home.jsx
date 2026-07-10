import { ArrowRight, HandHeart, MapPin, MapPinned, ShieldCheck, Star, Store, UsersRound } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Button from '../components/Button.jsx'
import CategoryCard from '../components/CategoryCard.jsx'
import ProductCard from '../components/ProductCard.jsx'
import SearchBar from '../components/SearchBar.jsx'
import SectionTitle from '../components/SectionTitle.jsx'
import { useCurrency } from '../context/CurrencyContext.jsx'
import { categories } from '../data/categories.js'
import { products } from '../data/products.js'
import { fetchProductOfDay, getFallbackProductOfDay, recordLocalProductClick } from '../services/productOfDayApi.js'
import { fetchProducts, getMarketplaceStats } from '../services/productApi.js'

function ProductSpotlightLink({ children, className, item }) {
  const handleClick = () => {
    recordLocalProductClick(item.id)
  }

  return (
    <Link className={className} onClick={handleClick} to={item.to}>
      {children}
    </Link>
  )
}

function SpotlightPrice({ price, size = 'large' }) {
  return (
    <div className="mt-2">
      <p className={size === 'large' ? 'text-3xl font-extrabold text-stone-950' : 'text-sm font-bold text-stone-950'}>{price.npr}</p>
      <p className={size === 'large' ? 'mt-1 text-base font-semibold text-stone-500' : 'mt-1 text-xs font-semibold text-stone-500'}>{price.usd}</p>
    </div>
  )
}

export default function Home() {
  const [query, setQuery] = useState('')
  const [spotlight, setSpotlight] = useState(getFallbackProductOfDay)
  const [featuredProducts, setFeaturedProducts] = useState(() => products.slice(0, 4))
  const [marketplaceStats, setMarketplaceStats] = useState({ sellers: 0, products: 0, districts: 0, averageRating: 0 })
  const navigate = useNavigate()
  const { error, formatNpr, formatUsd } = useCurrency()
  const featuredListing = spotlight.featured
  const heroListings = spotlight.topPicks

  useEffect(() => {
    const controller = new AbortController()
    const priceTools = { currencyError: error, formatNpr, formatUsd }

    fetchProductOfDay({ signal: controller.signal, ...priceTools })
      .then(setSpotlight)
      .catch(() => {
        if (!controller.signal.aborted) {
          setSpotlight(getFallbackProductOfDay(priceTools))
        }
      })

    return () => controller.abort()
  }, [error, formatNpr, formatUsd])

  useEffect(() => {
    let mounted = true

    Promise.all([fetchProducts(), getMarketplaceStats()]).then(([items, stats]) => {
      if (!mounted) return
      if (items.length > 0) setFeaturedProducts(items.slice(0, 4))
      setMarketplaceStats(stats)
    })

    return () => {
      mounted = false
    }
  }, [])

  const trackFeaturedClick = () => {
    recordLocalProductClick(featuredListing.id)
  }

  const heroStats = [
    [String(marketplaceStats.sellers), 'Sellers'],
    [String(marketplaceStats.products), 'Products'],
    [marketplaceStats.averageRating ? marketplaceStats.averageRating.toFixed(1) : '0.0', 'Avg rating'],
  ]

  const marketplaceSummaryStats = [
    [String(marketplaceStats.sellers), 'Local sellers'],
    [String(marketplaceStats.products), 'Products listed'],
    [String(marketplaceStats.districts), 'Districts covered'],
  ]

  const submitSearch = (event) => {
    event.preventDefault()
    navigate(`/marketplace?search=${encodeURIComponent(query)}`)
  }

  return (
    <>
      <section className="relative overflow-hidden bg-[#fbf3e4]">
        <div className="absolute inset-x-0 top-0 h-3 bg-[repeating-linear-gradient(90deg,#991b1b_0_24px,#f59e0b_24px_36px,#7c2d12_36px_48px)]" />
        <div className="mx-auto grid max-w-7xl gap-10 px-4 pb-12 pt-14 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:px-8 lg:pb-16 lg:pt-16">
          <div className="flex flex-col justify-center">
            <p className="mb-4 text-sm font-bold uppercase tracking-[0.18em] text-red-800">Nepali goods from local makers</p>
            <h1 className="max-w-3xl text-4xl font-extrabold leading-tight text-stone-950 sm:text-5xl lg:text-6xl">
              Shop handmade products from trusted local sellers.
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-stone-700">
              Find crafts, clothing, organic foods, and cultural pieces with seller details, ratings, and local pickup context in one place.
            </p>
            <div className="mt-8 max-w-2xl">
              <SearchBar value={query} onChange={setQuery} onSubmit={submitSearch} />
            </div>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Button to="/marketplace">Browse Marketplace <ArrowRight className="size-4" aria-hidden="true" /></Button>
              <Button to="/sell" variant="secondary">Open a Shop</Button>
            </div>
            <div className="mt-8 grid max-w-2xl grid-cols-3 gap-3">
              {heroStats.map(([value, label]) => (
                <div className="rounded-lg border border-red-100 bg-white/70 px-4 py-3" key={label}>
                  <p className="text-2xl font-extrabold text-stone-950">{value}</p>
                  <p className="mt-1 text-xs font-bold uppercase tracking-[0.12em] text-stone-500">{label}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="relative">
            <div className="absolute inset-0 translate-x-4 translate-y-4 rounded-lg bg-red-900" aria-hidden="true" />
            <div className="relative grid gap-4">
              <article className="grid overflow-hidden rounded-lg border border-red-100 bg-white shadow-xl sm:grid-cols-[0.95fr_1.05fr]">
                <ProductSpotlightLink className="group block min-h-72 overflow-hidden bg-stone-100" item={featuredListing}>
                  <img className="h-full min-h-72 w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105" src={featuredListing.image} alt={featuredListing.name} />
                </ProductSpotlightLink>
                <div className="flex flex-col p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-[0.14em] text-red-800">Product of the Day</p>
                      <h2 className="mt-2 text-2xl font-extrabold text-stone-950">{featuredListing.name}</h2>
                      <p className="mt-2 text-xs font-bold uppercase tracking-[0.12em] text-stone-500">{featuredListing.category}</p>
                    </div>
                    <span className="inline-flex min-h-9 items-center gap-1 rounded-lg bg-amber-100 px-3 text-sm font-bold text-stone-950">
                      <Star className="size-4 fill-amber-500 text-amber-500" aria-hidden="true" />
                      {featuredListing.rating}
                    </span>
                  </div>
                  <p className="mt-3 text-sm leading-6 text-stone-600">{featuredListing.seller}</p>
                  <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-stone-600">
                    <MapPin className="size-4 text-red-800" aria-hidden="true" />
                    {featuredListing.location}
                  </p>
                  <div className="mt-auto pt-6">
                    <p className="mb-2 text-sm font-semibold text-stone-500">{featuredListing.views.toLocaleString()} clicks/views today</p>
                    <SpotlightPrice price={featuredListing.price} />
                    <div className="mt-5 flex flex-col gap-2 sm:flex-row">
                      <Button onClick={trackFeaturedClick} to={featuredListing.to}>View Product</Button>
                      <Button to="/marketplace" variant="secondary">More Top Picks</Button>
                    </div>
                  </div>
                </div>
              </article>

              <div className="grid gap-4 sm:grid-cols-3">
                {heroListings.map((item) => (
                  <ProductSpotlightLink className="group overflow-hidden rounded-lg border border-red-100 bg-white shadow-sm transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-lg" item={item} key={item.id}>
                    <div className="overflow-hidden bg-stone-100">
                      <img className="aspect-[4/3] w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105" src={item.image} alt={item.name} />
                    </div>
                    <div className="p-4">
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-xs font-bold uppercase tracking-[0.12em] text-red-800">{item.category}</p>
                        <span className="inline-flex items-center gap-1 text-sm font-bold text-stone-700">
                          <Star className="size-4 fill-amber-500 text-amber-500" aria-hidden="true" />
                          {item.rating}
                        </span>
                      </div>
                      <h3 className="mt-2 text-base font-extrabold text-stone-950">{item.name}</h3>
                      <SpotlightPrice price={item.price} size="small" />
                    </div>
                  </ProductSpotlightLink>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <SectionTitle eyebrow="Browse by craft" title="Featured categories" description="A clean starting point for buyers who want to discover local makers by product type." />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((category) => <CategoryCard category={category} key={category.id} />)}
        </div>
      </section>

      <section className="bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionTitle eyebrow="Local finds" title="Featured products" description="Demo listings with Nepali themes, seller details, ratings, and cart actions." />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featuredProducts.map((product) => <ProductCard key={product.id} product={product} />)}
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-8 px-4 py-14 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:px-8">
        <div className="rounded-lg bg-red-800 p-8 text-white">
          <HandHeart className="size-10 text-amber-300" aria-hidden="true" />
          <h2 className="mt-5 text-3xl font-bold">Built for artisans and local sellers</h2>
          <p className="mt-4 leading-7 text-red-50">
            Sellers can create a shop profile, list products, view simple analytics, and manage inventory from one friendly dashboard.
          </p>
          <Button to="/sell" variant="gold" className="mt-6">Start Selling</Button>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {[
            {
              icon: ShieldCheck,
              title: 'Trustworthy sellers',
              text: 'See buyer-rated shops with Nepali reviews, order history, and verified seller details.',
              to: '/trustworthy-sellers',
              stat: '4.8+',
              statLabel: 'avg. rating',
              chips: ['Verified profiles', 'Buyer reviews', 'Fast response'],
              accent: 'from-red-800 to-red-950',
              previewIcon: Star,
            },
            {
              icon: MapPinned,
              title: 'Local reach',
              text: 'Explore sellers by city, district, and product type with map locations for each shop.',
              to: '/local-reach',
              stat: String(marketplaceStats.districts),
              statLabel: 'districts',
              chips: ['Map locations', 'City filters', 'Local products'],
              accent: 'from-stone-900 to-red-900',
              previewIcon: UsersRound,
            },
          ].map((benefit) => {
            const PreviewIcon = benefit.previewIcon
            const content = (
              <>
                <div className={`rounded-lg bg-gradient-to-br ${benefit.accent} p-5 text-white`}>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex size-12 items-center justify-center rounded-lg bg-white/15">
                      <benefit.icon className="size-7 text-amber-200" aria-hidden="true" />
                    </div>
                    <div className="rounded-lg bg-white/10 px-3 py-2 text-right">
                      <p className="text-2xl font-extrabold">{benefit.stat}</p>
                      <p className="text-xs font-semibold text-red-50">{benefit.statLabel}</p>
                    </div>
                  </div>
                  <h3 className="mt-5 text-xl font-bold">{benefit.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-red-50">{benefit.text}</p>
                </div>
                <div className="p-5">
                  <div className="flex flex-wrap gap-2">
                    {benefit.chips.map((chip) => (
                      <span className="rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-800" key={chip}>{chip}</span>
                    ))}
                  </div>
                  <div className="mt-5 flex items-center justify-between gap-4 border-t border-stone-100 pt-4">
                    <span className="inline-flex items-center gap-2 text-sm font-bold text-red-800">
                      Explore feature
                      <ArrowRight className="size-4 transition group-hover:translate-x-1" aria-hidden="true" />
                    </span>
                    <PreviewIcon className="size-6 text-amber-500" aria-hidden="true" />
                  </div>
                </div>
              </>
            )

            return benefit.to ? (
              <Link className="group block overflow-hidden rounded-lg border border-stone-200 bg-white shadow-sm transition-all duration-300 ease-out hover:-translate-y-1 hover:border-red-200 hover:shadow-xl" key={benefit.title} to={benefit.to}>
                {content}
              </Link>
            ) : (
              <div className="rounded-lg border border-stone-200 bg-white p-5 shadow-sm" key={benefit.title}>
                {content}
              </div>
            )
          })}
        </div>
      </section>

      <section className="bg-[#fbf3e4] py-12">
        <div className="mx-auto grid max-w-7xl gap-4 px-4 sm:grid-cols-3 sm:px-6 lg:px-8">
          {marketplaceSummaryStats.map(([value, label]) => (
            <div className="rounded-lg bg-white p-6 text-center shadow-sm" key={label}>
              <Store className="mx-auto size-7 text-red-800" aria-hidden="true" />
              <p className="mt-3 text-3xl font-extrabold text-stone-950">{value}</p>
              <p className="text-sm font-semibold text-stone-500">{label}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  )
}
