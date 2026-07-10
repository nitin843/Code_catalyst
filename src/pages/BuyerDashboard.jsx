import { Heart, History, MapPin, UserRound } from 'lucide-react'
import { useEffect, useState } from 'react'
import Badge from '../components/Badge.jsx'
import DashboardCard from '../components/DashboardCard.jsx'
import Price from '../components/Price.jsx'
import ProductCard from '../components/ProductCard.jsx'
import SectionTitle from '../components/SectionTitle.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { orders } from '../data/orders.js'
import { fetchProducts } from '../services/productApi.js'

export default function BuyerDashboard() {
  const { user } = useAuth()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true

    fetchProducts()
      .then((items) => {
        if (mounted) setProducts(items)
      })
      .finally(() => {
        if (mounted) setLoading(false)
      })

    return () => {
      mounted = false
    }
  }, [])

  const savedProducts = products.slice(0, 3)
  const recommendedProducts = products.slice(0, 4)
  const recentlyViewedProducts = products.slice(4, 7)

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <SectionTitle eyebrow="Buyer dashboard" title={`Welcome, ${user?.name || 'Buyer'}`} description="Track saved products, order history, recommendations, and recently viewed local items." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <DashboardCard icon={UserRound} label="Profile" value={user?.location || 'Kathmandu'} helper={user?.email || 'buyer@local.test'} />
        <DashboardCard icon={Heart} label="Saved products" value={savedProducts.length} helper="From live marketplace listings" />
        <DashboardCard icon={History} label="Orders" value={orders.length} helper="Mock order history" />
        <DashboardCard icon={MapPin} label="Preferred location" value={user?.preferredLocation || 'Lalitpur'} helper="Used for recommendations" />
      </div>
      <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_0.9fr]">
        <div>
          <SectionTitle title="Order history" />
          <div className="space-y-3">
            {orders.map((order) => (
              <div className="rounded-lg border border-stone-200 bg-white p-5 shadow-sm" key={order.id}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-bold text-stone-950">{order.id}</p>
                    <p className="mt-1 text-sm text-stone-500">{order.date} - {order.items.join(', ')}</p>
                  </div>
                  <Badge>{order.status}</Badge>
                </div>
                <Price amount={order.total} className="mt-4" />
              </div>
            ))}
          </div>
        </div>
        <div>
          <SectionTitle title="Saved products" />
          <div className="space-y-3">
            {loading ? <p className="text-sm font-semibold text-stone-500">Loading saved products...</p> : savedProducts.map((product) => (
              <div className="flex gap-3 rounded-lg border border-stone-200 bg-white p-3 shadow-sm" key={product.id}>
                <img className="size-20 rounded-lg object-cover" src={product.image} alt={product.name} />
                <div>
                  <p className="font-semibold text-stone-950">{product.name}</p>
                  <p className="text-sm text-stone-500">{product.location}</p>
                  <Price amount={product.price} className="mt-1" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="mt-10">
        <SectionTitle title="Recommended local products" />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {loading ? <p className="text-sm font-semibold text-stone-500">Loading recommendations...</p> : recommendedProducts.map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
      </div>
      <div className="mt-10">
        <SectionTitle title="Recently viewed products" />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {loading ? <p className="text-sm font-semibold text-stone-500">Loading products...</p> : recentlyViewedProducts.map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
      </div>
    </section>
  )
}
