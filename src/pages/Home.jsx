import { ArrowRight, HandHeart, MapPinned, ShieldCheck, Star, Store, UsersRound } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Button from '../components/Button.jsx'
import CategoryCard from '../components/CategoryCard.jsx'
import ProductCard from '../components/ProductCard.jsx'
import SearchBar from '../components/SearchBar.jsx'
import SectionTitle from '../components/SectionTitle.jsx'
import { categories } from '../data/categories.js'
import { products } from '../data/products.js'

const heroCollections = [
  {
    description: "Fresh artisan finds beyond today's featured picks",
    products: [
      {
        name: 'Singing Bowl',
        tag: 'Sound craft',
        image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/79/Nepal_singing_bowl.jpg/960px-Nepal_singing_bowl.jpg',
      },
      {
        name: 'Prayer Flags',
        tag: 'Himalayan textile',
        image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/18/Prayer_flags_in_Nepal.jpg/960px-Prayer_flags_in_Nepal.jpg',
      },
      {
        name: 'Carved Masks',
        tag: 'Wood craft',
        image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6a/Street_hawker_of_Nepalese_Carved_Masks_Kathmandu_Nepal_%282044126965%29.jpg/960px-Street_hawker_of_Nepalese_Carved_Masks_Kathmandu_Nepal_%282044126965%29.jpg',
      },
      {
        name: 'Kathmandu Pottery',
        tag: 'Clay craft',
        image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2d/Pottery_kathmandu.jpg/960px-Pottery_kathmandu.jpg',
      },
    ],
  },
  {
    description: 'Workshop pieces, festival colors, and market treasures',
    products: [
      {
        name: 'Thangka Art',
        tag: 'Sacred painting',
        image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a1/Nepalese_Thangka_Painter_-_Thangka_Art.jpg/960px-Nepalese_Thangka_Painter_-_Thangka_Art.jpg',
      },
      {
        name: 'Felt Dolls',
        tag: 'Soft craft',
        image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/54/Felt_Dolls_in_Thamel%2C_Kathmandu_Nepal-8312.jpg/960px-Felt_Dolls_in_Thamel%2C_Kathmandu_Nepal-8312.jpg',
      },
      {
        name: 'Metal Statue',
        tag: 'Newar craft',
        image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4e/A_large_Buddha_statue_in_the_workshop_waiting_for_its_turn_to_be_processed.jpg/960px-A_large_Buddha_statue_in_the_workshop_waiting_for_its_turn_to_be_processed.jpg',
      },
      {
        name: 'Market Finds',
        tag: 'Local bazaar',
        image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/46/Nepal_market.jpg/960px-Nepal_market.jpg',
      },
    ],
  },
]

export default function Home() {
  const [query, setQuery] = useState('')
  const [heroIndex, setHeroIndex] = useState(() => Math.floor(Math.random() * heroCollections.length))
  const navigate = useNavigate()
  const heroCollection = heroCollections[heroIndex]

  useEffect(() => {
    const timer = window.setInterval(() => {
      setHeroIndex((current) => (current + 1) % heroCollections.length)
    }, 7000)

    return () => window.clearInterval(timer)
  }, [])

  const submitSearch = (event) => {
    event.preventDefault()
    navigate(`/marketplace?search=${encodeURIComponent(query)}`)
  }

  return (
    <>
      <section className="relative overflow-hidden bg-[#fbf3e4]">
        <div className="absolute inset-x-0 top-0 h-3 bg-[repeating-linear-gradient(90deg,#991b1b_0_24px,#f59e0b_24px_36px,#7c2d12_36px_48px)]" />
        <div className="mx-auto grid max-w-7xl gap-10 px-4 pb-16 pt-14 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:px-8 lg:pb-20 lg:pt-20">
          <div className="flex flex-col justify-center">
            <p className="mb-4 text-sm font-bold uppercase tracking-[0.18em] text-red-800">Made in Nepal, made with care</p>
            <h1 className="max-w-3xl text-4xl font-extrabold leading-tight text-stone-950 sm:text-5xl lg:text-6xl">
              Support local Nepali artisans and small businesses.
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-stone-700">
              Discover handmade crafts, cultural clothing, organic foods, and local products from sellers across Nepal.
            </p>
            <div className="mt-8 max-w-2xl">
              <SearchBar value={query} onChange={setQuery} onSubmit={submitSearch} />
            </div>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Button to="/marketplace">Shop Local <ArrowRight className="size-4" aria-hidden="true" /></Button>
              <Button to="/sell" variant="secondary">Become a Seller</Button>
            </div>
          </div>
          <div className="rounded-lg bg-red-900 p-4 shadow-xl">
            <div className="grid min-h-[420px] gap-3 sm:grid-cols-2">
              {heroCollection.products.map((item, index) => (
                <article className={`group relative overflow-hidden rounded-lg bg-stone-100 ${index === 0 ? 'sm:row-span-2' : ''}`} key={item.name}>
                  <img className="h-full min-h-44 w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105" src={item.image} alt={item.name} />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-stone-950/80 via-stone-950/45 to-transparent p-4 text-white">
                    <p className="text-xs font-bold uppercase tracking-[0.14em] text-amber-200">{item.tag}</p>
                    <h2 className="mt-1 text-lg font-bold">{item.name}</h2>
                  </div>
                </article>
              ))}
            </div>
            <div className="mt-3 rounded-lg border border-white/35 bg-white/95 p-4 shadow-lg">
              <p className="text-sm font-bold uppercase tracking-[0.14em] text-red-800">Featured today</p>
              <p className="mt-1 text-xl font-bold text-stone-950">{heroCollection.description}</p>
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
            {products.slice(0, 4).map((product) => <ProductCard key={product.id} product={product} />)}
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
              stat: '18',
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
          {[
            ['120+', 'Local sellers'],
            ['850+', 'Products listed'],
            ['18', 'Districts covered'],
          ].map(([value, label]) => (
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
