import { MapPin, Star } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext.jsx'
import Button from './Button.jsx'
import Price from './Price.jsx'

export default function ProductCard({ product }) {
  const { addToCart } = useCart()

  return (
    <article className="group overflow-hidden rounded-lg border border-stone-200 bg-white shadow-sm transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-md">
      <Link to={`/products/${product.slug}`} className="block overflow-hidden bg-stone-100">
        <img className="aspect-[4/3] w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105" src={product.image} alt={product.name} loading="lazy" />
      </Link>
      <div className="space-y-4 p-4">
        <div>
          <div className="mb-2 flex items-center justify-between gap-3">
            <span className="rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-800">{product.category}</span>
            <span className="flex items-center gap-1 text-sm font-semibold text-amber-700">
              <Star className="size-4 fill-amber-500 text-amber-500" aria-hidden="true" />
              {product.rating}
            </span>
          </div>
          <Link to={`/products/${product.slug}`} className="line-clamp-2 text-lg font-bold text-stone-950 hover:text-red-800">
            {product.name}
          </Link>
          <Price amount={product.price} className="mt-1" />
          {product.recommendationReason && (
            <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-sm font-semibold leading-6 text-amber-900">
              {product.recommendationReason}
            </p>
          )}
        </div>
        <div className="space-y-1 text-sm text-stone-600">
          <p>{product.sellerName}</p>
          <p className="flex items-center gap-1.5">
            <MapPin className="size-4 text-stone-400" aria-hidden="true" />
            {product.location}
          </p>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Button to={`/products/${product.slug}`} variant="secondary" className="px-3">
            View Details
          </Button>
          <Button className="px-3" onClick={() => addToCart(product)}>
            Add to Cart
          </Button>
        </div>
      </div>
    </article>
  )
}
