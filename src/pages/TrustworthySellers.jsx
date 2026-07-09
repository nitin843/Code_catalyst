import { MapPin, Quote, ShieldCheck, Star, Store } from 'lucide-react'
import Badge from '../components/Badge.jsx'
import SectionTitle from '../components/SectionTitle.jsx'
import { sellers } from '../data/sellers.js'

const sellerTrustDetails = {
  s1: {
    completedOrders: 184,
    responseTime: 'Within 2 hours',
    specialty: 'Dhaka textiles',
    reviews: [
      { buyer: 'स्मृति कार्की', rating: 5, text: 'टोपीको कपडा र सिलाइ धेरै राम्रो छ। डेलिभरी पनि समयमा आयो।' },
      { buyer: 'आर्यन महर्जन', rating: 5, text: 'उत्पादन फोटोमा देखिएजस्तै आयो। उपहारका लागि एकदमै राम्रो।' },
    ],
  },
  s2: {
    completedOrders: 142,
    responseTime: 'Same day',
    specialty: 'Lokta paper goods',
    reviews: [
      { buyer: 'निमा तामाङ', rating: 5, text: 'लोक्टा पेपरको गुणस्तर उत्कृष्ट छ। प्याकिङ पनि सफा र सुरक्षित थियो।' },
      { buyer: 'प्रज्ञा श्रेष्ठ', rating: 4.8, text: 'नोटबुक हातले बनाएको जस्तो प्राकृतिक र बलियो लाग्यो। फेरि किन्न मन छ।' },
    ],
  },
  s3: {
    completedOrders: 96,
    responseTime: 'Within 3 hours',
    specialty: 'Mithila paintings',
    reviews: [
      { buyer: 'सविता यादव', rating: 5, text: 'मिथिला चित्रको रंग र डिजाइन एकदमै सुन्दर छ। घरको भित्तामा धेरै राम्रो देखियो।' },
      { buyer: 'रोशन साह', rating: 4.9, text: 'कलाकारसँग कुरा गर्न सजिलो भयो। अर्डर समयमै तयार भयो।' },
    ],
  },
  s4: {
    completedOrders: 121,
    responseTime: 'Within 1 hour',
    specialty: 'Local food products',
    reviews: [
      { buyer: 'अमृता गुरुङ', rating: 4.8, text: 'चिया ताजा र सुगन्धित थियो। प्याकेट राम्रोसँग बन्द गरिएको थियो।' },
      { buyer: 'बिबेक थापा', rating: 4.7, text: 'मसला र स्थानीय सामानको स्वाद राम्रो छ। ग्राहक सेवा पनि छिटो छ।' },
    ],
  },
}

function RatingStars({ rating }) {
  return (
    <span className="flex items-center gap-1 text-amber-700" aria-label={`${rating} star rating`}>
      {[1, 2, 3, 4, 5].map((value) => (
        <Star
          className={`size-4 ${value <= Math.round(rating) ? 'fill-amber-500 text-amber-500' : 'text-stone-300'}`}
          aria-hidden="true"
          key={value}
        />
      ))}
    </span>
  )
}

export default function TrustworthySellers() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <SectionTitle
        eyebrow="Trustworthy sellers"
        title="Buyer-rated local sellers"
        description="Browse seller profiles with customer ratings, order history, response time, and Nepali buyer reviews."
      />
      <div className="grid gap-5 lg:grid-cols-2">
        {sellers.map((seller) => {
          const trust = sellerTrustDetails[seller.id]

          return (
            <article className="rounded-lg border border-stone-200 bg-white p-5 shadow-sm" key={seller.id}>
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 text-red-800">
                    <ShieldCheck className="size-6" aria-hidden="true" />
                    <Badge>Verified seller</Badge>
                  </div>
                  <h1 className="mt-4 text-2xl font-bold text-stone-950">{seller.name}</h1>
                  <p className="mt-1 text-sm font-semibold text-stone-600">Owner: {seller.owner}</p>
                </div>
                <div className="rounded-lg bg-red-50 px-4 py-3 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <RatingStars rating={seller.rating} />
                    <span className="font-bold text-red-800">{seller.rating}</span>
                  </div>
                  <p className="mt-1 text-xs font-semibold text-stone-500">{trust.completedOrders} buyer orders</p>
                </div>
              </div>

              <p className="mt-4 leading-7 text-stone-600">{seller.story}</p>

              <div className="mt-5 grid gap-3 sm:grid-cols-3">
                <div className="rounded-lg bg-stone-50 p-3">
                  <MapPin className="size-5 text-red-800" aria-hidden="true" />
                  <p className="mt-2 text-sm font-semibold text-stone-950">{seller.location}</p>
                  <p className="text-xs text-stone-500">Seller location</p>
                </div>
                <div className="rounded-lg bg-stone-50 p-3">
                  <Store className="size-5 text-red-800" aria-hidden="true" />
                  <p className="mt-2 text-sm font-semibold text-stone-950">{trust.specialty}</p>
                  <p className="text-xs text-stone-500">Specialty</p>
                </div>
                <div className="rounded-lg bg-stone-50 p-3">
                  <ShieldCheck className="size-5 text-red-800" aria-hidden="true" />
                  <p className="mt-2 text-sm font-semibold text-stone-950">{trust.responseTime}</p>
                  <p className="text-xs text-stone-500">Avg. response</p>
                </div>
              </div>

              <div className="mt-5 space-y-3">
                {trust.reviews.map((review) => (
                  <div className="rounded-lg border border-stone-200 bg-stone-50 p-4" key={review.buyer}>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <p className="font-semibold text-stone-950">{review.buyer}</p>
                      <div className="flex items-center gap-2">
                        <RatingStars rating={review.rating} />
                        <span className="text-sm font-bold text-amber-700">{review.rating}</span>
                      </div>
                    </div>
                    <p className="mt-3 flex gap-2 leading-7 text-stone-700">
                      <Quote className="mt-1 size-4 shrink-0 text-red-800" aria-hidden="true" />
                      {review.text}
                    </p>
                  </div>
                ))}
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}
