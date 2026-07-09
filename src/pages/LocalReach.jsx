import { ExternalLink, MapPin, PackageSearch, Store, Tag } from 'lucide-react'
import Button from '../components/Button.jsx'
import SectionTitle from '../components/SectionTitle.jsx'
import { products } from '../data/products.js'
import { sellers } from '../data/sellers.js'

const districtDetails = {
  Kathmandu: 'Central artisan hub for textiles, jewelry, and cultural products.',
  Lalitpur: 'Known for paper craft, metal work, and small creative studios.',
  Janakpur: 'A strong center for Mithila art and cultural home decor.',
  Pokhara: 'Local food, pantry goods, and farm-linked sellers.',
}

const mapQuery = (seller) => `${seller.name}, ${seller.location}, Nepal`
const googleMapsEmbedUrl = (seller) => `https://www.google.com/maps?q=${encodeURIComponent(mapQuery(seller))}&output=embed`
const googleMapsUrl = (seller) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery(seller))}`

export default function LocalReach() {
  const locations = sellers.map((seller) => {
    const locationProducts = products.filter((product) => product.sellerId === seller.id)
    const categories = [...new Set(locationProducts.map((product) => product.category))]

    return {
      ...seller,
      categories,
      products: locationProducts,
      description: districtDetails[seller.location] || 'Local seller region with handmade and small-batch products.',
    }
  })

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <SectionTitle
        eyebrow="Local reach"
        title="Discover sellers by city, district, and product type"
        description="Explore where NepShip sellers are based, what they specialize in, and which local products are available from each region."
      />

      <div className="grid gap-5 lg:grid-cols-2">
        {locations.map((seller) => (
          <article className="rounded-lg border border-stone-200 bg-white p-5 shadow-sm" key={seller.id}>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-red-800">
                  <MapPin className="size-6" aria-hidden="true" />
                  <span className="text-sm font-bold uppercase tracking-[0.14em]">{seller.location}</span>
                </div>
                <h1 className="mt-3 text-2xl font-bold text-stone-950">{seller.name}</h1>
                <p className="mt-2 leading-7 text-stone-600">{seller.description}</p>
              </div>
              <div className="rounded-lg bg-red-50 px-4 py-3 text-right">
                <p className="text-2xl font-extrabold text-red-800">{seller.products.length}</p>
                <p className="text-xs font-semibold text-stone-500">listed products</p>
              </div>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <div className="rounded-lg bg-stone-50 p-4">
                <Store className="size-5 text-red-800" aria-hidden="true" />
                <p className="mt-2 text-sm font-semibold text-stone-950">Owner: {seller.owner}</p>
                <p className="text-xs text-stone-500">Joined {seller.joined}</p>
              </div>
              <div className="rounded-lg bg-stone-50 p-4">
                <PackageSearch className="size-5 text-red-800" aria-hidden="true" />
                <p className="mt-2 text-sm font-semibold text-stone-950">{seller.rating} seller rating</p>
                <p className="text-xs text-stone-500">Buyer reviewed profile</p>
              </div>
            </div>

            <div className="mt-5 overflow-hidden rounded-lg border border-stone-200 bg-stone-50">
              <iframe
                className="h-56 w-full"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                src={googleMapsEmbedUrl(seller)}
                title={`${seller.name} map location`}
              />
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-200 bg-white p-3">
                <p className="text-sm font-semibold text-stone-700">{seller.location}, Nepal</p>
                <a
                  className="inline-flex min-h-10 items-center gap-2 rounded-lg px-3 text-sm font-semibold text-red-800 hover:bg-red-50"
                  href={googleMapsUrl(seller)}
                  rel="noreferrer"
                  target="_blank"
                >
                  Open in Google Maps
                  <ExternalLink className="size-4" aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="mt-5">
              <p className="text-sm font-bold text-stone-950">Product types in this area</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {seller.categories.map((category) => (
                  <span className="inline-flex items-center gap-1 rounded-full border border-red-100 bg-red-50 px-3 py-1 text-xs font-semibold text-red-800" key={category}>
                    <Tag className="size-3" aria-hidden="true" />
                    {category}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {seller.products.slice(0, 4).map((product) => (
                <div className="flex gap-3 rounded-lg border border-stone-200 p-3" key={product.id}>
                  <img className="size-16 rounded-lg object-cover" src={product.image} alt={product.name} />
                  <div>
                    <p className="font-semibold text-stone-950">{product.name}</p>
                    <p className="text-sm text-stone-500">{product.category}</p>
                  </div>
                </div>
              ))}
            </div>

            <Button className="mt-5" to={`/marketplace?search=${encodeURIComponent(seller.location)}`} variant="secondary">
              Browse {seller.location} Products
            </Button>
          </article>
        ))}
      </div>
    </section>
  )
}
