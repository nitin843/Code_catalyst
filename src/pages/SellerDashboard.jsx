import { Eye, Package, ShoppingBag, Wallet } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import Badge from '../components/Badge.jsx'
import DashboardCard from '../components/DashboardCard.jsx'
import EmptyState from '../components/EmptyState.jsx'
import Price from '../components/Price.jsx'
import ProductForm from '../components/ProductForm.jsx'
import SectionTitle from '../components/SectionTitle.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { useCurrency } from '../context/CurrencyContext.jsx'
import { createSellerProduct, deleteSellerProduct, fetchSellerProducts } from '../services/productApi.js'

export default function SellerDashboard() {
  const { user } = useAuth()
  const { error, formatNpr, formatUsd } = useCurrency()
  const [sellerProducts, setSellerProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const revenue = useMemo(() => sellerProducts.reduce((sum, item) => sum + item.price * 2, 0), [sellerProducts])
  const revenueUsd = formatUsd(revenue)

  useEffect(() => {
    let mounted = true

    if (!user?.id) return undefined

    setLoading(true)
    fetchSellerProducts(user.id)
      .then((items) => {
        if (!mounted) return
        setSellerProducts(items)
        setLoadError('')
      })
      .catch((fetchError) => {
        if (!mounted) return
        setLoadError(fetchError.message || 'Unable to load your products.')
      })
      .finally(() => {
        if (mounted) setLoading(false)
      })

    return () => {
      mounted = false
    }
  }, [user?.id])

  const handleCreateProduct = async (values) => {
    const product = await createSellerProduct({ values, user })
    setSellerProducts((current) => [product, ...current])
  }

  const handleDeleteProduct = async (product) => {
    await deleteSellerProduct(product)
    setSellerProducts((current) => current.filter((item) => item.id !== product.id))
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <SectionTitle eyebrow="Seller dashboard" title={`Namaste, ${user?.name || 'Seller'}`} description="Manage product listings, preview analytics, and prepare new items for the marketplace." />
      <div className="mb-6 rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-bold text-stone-950">{user?.shopName || 'Himalayan Handmade Co.'}</h2>
        <p className="mt-2 text-stone-600">{user?.description || 'A local shop selling handmade Nepali goods for modern homes and thoughtful gifts.'}</p>
        <div className="mt-4 flex flex-wrap gap-2 text-sm">
          <Badge>{user?.location || 'Pokhara'}</Badge>
          <Badge>{user?.category || 'Handmade Crafts'}</Badge>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <DashboardCard icon={Package} label="Total products" value={sellerProducts.length} helper="Across all statuses" />
        <DashboardCard icon={Eye} label="Total views" value="3,645" helper="Last 30 days" />
        <DashboardCard icon={ShoppingBag} label="Total orders" value="42" helper="Demo order count" />
        <DashboardCard icon={Wallet} label="Estimated revenue" value={formatNpr(revenue)} helper={revenueUsd ? `${revenueUsd} USD mock estimate` : error || 'Loading USD estimate'} />
      </div>
      <div className="mt-10">
        <SectionTitle title="Add new product" description="Upload a product with a real image. Active listings appear in the buyer marketplace immediately." />
        <ProductForm disabled={!user?.id} onSubmit={handleCreateProduct} />
      </div>
      <div className="mt-10">
        <SectionTitle title="Manage listed products" />
        <div className="overflow-hidden rounded-lg border border-stone-200 bg-white shadow-sm">
          <div className="hidden grid-cols-[1.5fr_1fr_1fr_1fr_auto] gap-4 border-b border-stone-200 bg-stone-50 px-5 py-3 text-sm font-semibold text-stone-600 md:grid">
            <span>Product</span>
            <span>Category</span>
            <span>Price</span>
            <span>Status</span>
            <span>Actions</span>
          </div>
          {loading ? (
            <p className="px-5 py-6 text-sm font-semibold text-stone-500">Loading your products...</p>
          ) : loadError ? (
            <p className="px-5 py-6 text-sm font-semibold text-red-800">{loadError}</p>
          ) : sellerProducts.length > 0 ? (
            sellerProducts.map((product) => (
              <div className="grid gap-3 border-b border-stone-100 px-5 py-4 last:border-b-0 md:grid-cols-[1.5fr_1fr_1fr_1fr_auto] md:items-center" key={product.id}>
                <div className="flex items-center gap-3">
                  <img className="size-14 rounded-lg object-cover" src={product.image} alt={product.name} />
                  <div>
                    <p className="font-semibold text-stone-950">{product.name}</p>
                    <p className="text-sm text-stone-500">{product.location}</p>
                  </div>
                </div>
                <p className="text-sm text-stone-600">{product.category}</p>
                <Price amount={product.price} nprClassName="font-semibold text-stone-950" />
                <Badge>{product.status}</Badge>
                <div className="flex gap-2">
                  <button className="min-h-11 rounded-lg px-3 text-sm font-semibold text-stone-600 hover:bg-stone-100" onClick={() => handleDeleteProduct(product)} type="button">Delete</button>
                </div>
              </div>
            ))
          ) : (
            <div className="p-5">
              <EmptyState title="No products yet" message="Add your first product above and it will become visible to buyers right away." />
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
