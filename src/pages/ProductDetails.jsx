import { MapPin, MessageCircle, ShieldCheck, Star } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Button from '../components/Button.jsx'
import EmptyState from '../components/EmptyState.jsx'
import Price from '../components/Price.jsx'
import ProductCard from '../components/ProductCard.jsx'
import SectionTitle from '../components/SectionTitle.jsx'
import { useCart } from '../context/CartContext.jsx'
import { fetchProductBySlug, fetchRelatedProducts } from '../services/productApi.js'

export default function ProductDetails() {
  const { slug } = useParams()
  const { addToCart } = useCart()
  const [product, setProduct] = useState(null)
  const [related, setRelated] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  useEffect(() => {
    let mounted = true

    setLoading(true)
    setLoadError('')

    fetchProductBySlug(slug)
      .then(async (item) => {
        if (!mounted) return
        setProduct(item)
        setRelated(item ? await fetchRelatedProducts(item) : [])
      })
      .catch((error) => {
        if (!mounted) return
        setLoadError(error.message || 'Unable to load product.')
      })
      .finally(() => {
        if (mounted) setLoading(false)
      })

    return () => {
      mounted = false
    }
  }, [slug])

  if (loading) {
    return (
      <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <p className="rounded-lg border border-stone-200 bg-white p-5 text-sm font-semibold text-stone-600 shadow-sm">Loading product...</p>
      </section>
    )
  }

  if (loadError) {
    return (
      <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <EmptyState title="Unable to load product" message={loadError} actionLabel="Back to Marketplace" actionTo="/marketplace" />
      </section>
    )
  }

  if (!product) {
    return (
      <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <EmptyState title="Product not found" message="This listing may have moved or no longer exists." actionLabel="Back to Marketplace" actionTo="/marketplace" />
      </section>
    )
  }

  return (
    <>
      <section className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1fr_0.9fr] lg:px-8">
        <div className="space-y-4">
          <img className="aspect-[4/3] w-full rounded-lg object-cover shadow-sm" src={product.image} alt={product.name} />
          <div className="grid grid-cols-3 gap-3">
            {[product.image, product.image, product.image].map((image, index) => (
              <img className="aspect-[4/3] rounded-lg border border-stone-200 object-cover" src={image} alt={`${product.name} gallery ${index + 1}`} key={index} />
            ))}
          </div>
        </div>
        <div className="rounded-lg border border-stone-200 bg-white p-6 shadow-sm">
          <Link className="text-sm font-semibold text-red-800 hover:underline" to="/marketplace">Back to marketplace</Link>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <span className="rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-800">{product.category}</span>
            <span className="flex items-center gap-1 text-sm font-semibold text-amber-700"><Star className="size-4 fill-amber-500 text-amber-500" aria-hidden="true" /> {product.rating}</span>
            <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-semibold text-stone-700">{product.stock} in stock</span>
          </div>
          <h1 className="mt-5 text-3xl font-extrabold text-stone-950 sm:text-4xl">{product.name}</h1>
          <Price amount={product.price} className="mt-3" nprClassName="text-2xl font-bold text-red-800" usdClassName="mt-1 text-base font-semibold text-stone-500" />
          <p className="mt-5 leading-8 text-stone-600">{product.description}</p>
          <div className="mt-6 rounded-lg bg-[#fbf3e4] p-5">
            <h2 className="font-bold text-stone-950">Seller information</h2>
            <p className="mt-2 font-semibold text-stone-800">{product.sellerName}</p>
            <p className="mt-1 flex items-center gap-2 text-sm text-stone-600"><MapPin className="size-4" aria-hidden="true" /> {product.location}</p>
            <p className="mt-3 text-sm leading-6 text-stone-600">This product was listed by a NepShip seller and is available for buyers in the marketplace.</p>
          </div>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <Button onClick={() => addToCart(product)}>Add to Cart</Button>
            <Button variant="secondary" onClick={() => window.alert(`Contact request sent to ${product.sellerName}.`)}>
              <MessageCircle className="size-4" aria-hidden="true" />
              Contact Seller
            </Button>
          </div>
          <p className="mt-5 flex items-center gap-2 text-sm text-stone-500"><ShieldCheck className="size-4 text-red-800" aria-hidden="true" /> Secure checkout and seller contact are handled through NepShip.</p>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 pb-14 sm:px-6 lg:px-8">
        <SectionTitle title="Related products" description="More local products from the same category." />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {related.map((item) => <ProductCard key={item.id} product={item} />)}
        </div>
      </section>
    </>
  )
}
