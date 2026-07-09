import { ArrowRight, BarChart3, PackagePlus, Store } from 'lucide-react'
import Button from '../components/Button.jsx'
import SectionTitle from '../components/SectionTitle.jsx'

export default function Sell() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid gap-8 rounded-lg bg-red-800 p-8 text-white lg:grid-cols-[1.1fr_0.9fr] lg:p-10">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-amber-200">Seller tools</p>
          <h1 className="mt-3 text-4xl font-extrabold">Bring your local shop online.</h1>
          <p className="mt-4 max-w-2xl leading-7 text-red-50">Create a seller profile, add handmade or local products, and use the dashboard to manage listings in a hackathon-ready flow.</p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Button to="/seller/sign-up" variant="gold">Sign Up as Seller <ArrowRight className="size-4" aria-hidden="true" /></Button>
            <Button to="/seller/sign-in" variant="secondary">Sign In as Seller</Button>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1">
          {[
            { icon: Store, title: 'Shop profile' },
            { icon: PackagePlus, title: 'Product listings' },
            { icon: BarChart3, title: 'Simple analytics' },
          ].map((item) => (
            <div className="rounded-lg bg-white/10 p-5" key={item.title}>
              <item.icon className="size-7 text-amber-200" aria-hidden="true" />
              <p className="mt-3 font-bold">{item.title}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="mt-10">
        <SectionTitle title="What sellers can do" />
        <div className="grid gap-5 md:grid-cols-3">
          {['List products with price, stock, and description', 'Show seller location and business details', 'Track mock views, orders, and revenue'].map((text) => (
            <div className="rounded-lg border border-stone-200 bg-white p-5 shadow-sm" key={text}>{text}</div>
          ))}
        </div>
      </div>
    </section>
  )
}
