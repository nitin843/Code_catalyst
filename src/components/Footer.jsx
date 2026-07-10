import { Camera, Mail, MapPin, Phone, Share2 } from 'lucide-react'
import { useState } from 'react'
import { useCurrency } from '../context/CurrencyContext.jsx'
import Logo from './Logo.jsx'

const campusPhotos = [
  {
    alt: 'Everest Engineering College building in Sanepa, Lalitpur',
    src: 'https://www.educatenepal.com/uploads/college/1726481389_0bc6aec3e0af1549c888.jpg',
  },
  {
    alt: 'Everest Engineering College campus building',
    src: 'https://www.educatenepal.com/uploads/college/1726481777_b3505f84216648d0a4dd.jpg',
  },
  {
    alt: 'Everest Engineering College building and courtyard',
    src: 'https://www.collegenp.com/uploads/2025/02/everest-engineering-college-eec-building.jpg',
  },
]

export default function Footer() {
  const { usdToNpr } = useCurrency()
  const [shareStatus, setShareStatus] = useState('')

  const handleShare = async () => {
    const shareData = {
      title: 'NepShip',
      text: 'Discover Nepali local artisans, sellers, and handmade products on NepShip.',
      url: window.location.origin,
    }

    try {
      if (navigator.share) {
        await navigator.share(shareData)
        setShareStatus('Shared')
        return
      }

      await navigator.clipboard.writeText(shareData.url)
      setShareStatus('Link copied')
    } catch {
      setShareStatus('Share NepShip')
    }
  }

  return (
    <footer className="border-t border-stone-200 bg-stone-950 text-stone-200">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1.4fr_1fr_1fr] lg:px-8">
        <div>
          <div className="flex items-center gap-3">
            <Logo className="h-16" inverted />
          </div>
          <p className="mt-4 max-w-md text-sm leading-6 text-stone-400">
            A trusted marketplace for discovering handmade, cultural, organic, and local Nepali products from verified sellers.
          </p>
        </div>
        <div>
          <h2 className="font-semibold text-white">Marketplace</h2>
          <div className="mt-4 space-y-3 text-sm text-stone-400">
            <p>Discover verified local sellers and handmade Nepali products.</p>
            <p>Shop by category, seller location, ratings, and buyer reviews.</p>
            <p>Secure checkout experience coming soon for buyers and sellers.</p>
            <p>
              USD estimates are updated with live exchange rates from{' '}
              <a className="font-semibold text-amber-300 hover:text-amber-200" href="https://www.exchangerate-api.com" rel="noreferrer" target="_blank">
                Exchange Rate API
              </a>
              {usdToNpr && `: 1 USD = NPR ${usdToNpr.toFixed(2)}`}
            </p>
          </div>
        </div>
        <div>
          <h2 className="font-semibold text-white">Contact</h2>
          <div className="mt-4 space-y-3 text-sm text-stone-400">
            <p className="flex items-center gap-2"><MapPin className="size-4" aria-hidden="true" /> Everest Engineering College, Sanepa, Lalitpur</p>
            <p className="flex items-center gap-2"><Mail className="size-4" aria-hidden="true" /> nepship01@gmail.com</p>
            <p className="flex items-center gap-2"><Phone className="size-4" aria-hidden="true" /> +977 9749887055</p>
            <div className="pt-2">
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-stone-500">Campus photos</p>
              <div className="grid grid-cols-3 gap-2">
                {campusPhotos.map((photo) => (
                  <a className="group overflow-hidden rounded-lg border border-white/10 bg-white/10" href="https://www.eemc.edu.np/gallery" key={photo.src} rel="noreferrer" target="_blank">
                    <img className="aspect-square w-full object-cover transition-transform duration-500 ease-out group-hover:scale-110" src={photo.src} alt={photo.alt} loading="lazy" />
                  </a>
                ))}
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <a className="flex min-h-10 items-center gap-2 rounded-lg bg-white/10 px-3 text-sm font-semibold text-stone-200 hover:bg-white/15" href="https://www.eemc.edu.np/gallery" rel="noreferrer" target="_blank">
                <Camera className="size-4" aria-hidden="true" />
                Gallery
              </a>
              <button className="flex min-h-10 items-center gap-2 rounded-lg bg-white/10 px-3 text-sm font-semibold text-stone-200 hover:bg-white/15" onClick={handleShare} type="button">
                <Share2 className="size-4" aria-hidden="true" />
                Share
              </button>
              {shareStatus && <span className="text-xs font-semibold text-amber-300">{shareStatus}</span>}
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
