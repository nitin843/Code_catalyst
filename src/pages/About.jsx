import { HandHeart, Leaf, Store, UsersRound } from 'lucide-react'
import SectionTitle from '../components/SectionTitle.jsx'

export default function About() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-lg bg-[#fbf3e4] p-8 sm:p-10">
        <SectionTitle
          eyebrow="About"
          title="A local-first marketplace for Nepali makers"
          description="Nepal Local Artisan Marketplace is a hackathon prototype designed to help artisans, small businesses, and local sellers reach more customers with a simple digital storefront."
        />
      </div>
      <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
        {[
          { icon: HandHeart, title: 'Support artisans', text: 'Give local makers a direct path to buyers who value handmade work.' },
          { icon: Store, title: 'Grow small shops', text: 'Help small businesses present products with clear prices and seller details.' },
          { icon: Leaf, title: 'Promote local goods', text: 'Feature cultural, organic, and locally sourced products from Nepal.' },
          { icon: UsersRound, title: 'Encourage commerce', text: 'Make local discovery easier for buyers across cities and districts.' },
        ].map((item) => (
          <div className="rounded-lg border border-stone-200 bg-white p-5 shadow-sm" key={item.title}>
            <item.icon className="size-8 text-red-800" aria-hidden="true" />
            <h2 className="mt-4 font-bold text-stone-950">{item.title}</h2>
            <p className="mt-2 text-sm leading-6 text-stone-600">{item.text}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
