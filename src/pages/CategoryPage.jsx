import { ArrowLeft, MapPin, Star } from 'lucide-react'
import { Link, Navigate, useParams } from 'react-router-dom'
import Badge from '../components/Badge.jsx'
import Button from '../components/Button.jsx'
import Price from '../components/Price.jsx'
import SectionTitle from '../components/SectionTitle.jsx'
import { useCart } from '../context/CartContext.jsx'
import { categories } from '../data/categories.js'
import { categoryListings } from '../data/categoryListings.js'

export default function CategoryPage() {
  const { categoryId } = useParams()
  const { addToCart } = useCart()
  const category = categories.find((item) => item.id === categoryId)

  if (!category) return <Navigate to="/" replace />

  const listings = categoryListings[category.id] || []

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Link className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-red-800 hover:text-red-900" to="/">
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to featured categories
      </Link>
      <SectionTitle eyebrow="Category" title={category.name} description={category.description} />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {listings.map((item) => (
          <article className="overflow-hidden rounded-lg border border-stone-200 bg-white shadow-sm transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-md" key={item.id}>
            <img className="aspect-[4/3] w-full object-cover" src={item.image} alt={item.name} loading="lazy" />
            <div className="space-y-4 p-5">
              <div className="flex items-center justify-between gap-3">
                <Badge>{category.name}</Badge>
                <span className="flex items-center gap-1 text-sm font-semibold text-amber-700">
                  <Star className="size-4 fill-amber-500 text-amber-500" aria-hidden="true" />
                  4.{item.id.length % 4 + 6}
                </span>
              </div>
              <div>
                <h1 className="text-xl font-bold text-stone-950">{item.name}</h1>
                <p className="mt-2 text-sm leading-6 text-stone-600">{item.description}</p>
                <Price amount={item.price} className="mt-3" />
              </div>
              <div className="space-y-1 text-sm text-stone-600">
                <p>{item.sellerName}</p>
                <p className="flex items-center gap-1.5">
                  <MapPin className="size-4 text-stone-400" aria-hidden="true" />
                  {item.location}
                </p>
              </div>
              <Button className="w-full" onClick={() => addToCart({ ...item, category: category.name, rating: 4.8, slug: item.id })}>
                Add to Cart
              </Button>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
