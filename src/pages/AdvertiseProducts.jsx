import { BadgeCheck, BarChart3, Megaphone, Sparkles, Target, Wallet } from 'lucide-react'
import Button from '../components/Button.jsx'
import Price from '../components/Price.jsx'
import SectionTitle from '../components/SectionTitle.jsx'
import { useCurrency } from '../context/CurrencyContext.jsx'

const boostPlans = [
  {
    name: 'Starter Boost',
    nprPrice: 499,
    reach: '3 days',
    features: ['Featured in search results', 'Priority marketplace placement', 'Basic views report'],
  },
  {
    name: 'Growth Boost',
    nprPrice: 999,
    reach: '7 days',
    features: ['Homepage product spotlight', 'Category page promotion', 'Buyer click report'],
  },
  {
    name: 'Festival Boost',
    nprPrice: 1899,
    reach: '14 days',
    features: ['Top product placement', 'Festival campaign badge', 'Advanced reach report'],
  },
]

export default function AdvertiseProducts() {
  const { error, updatedAt, usdToNpr } = useCurrency()

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid gap-8 rounded-lg bg-red-900 p-8 text-white lg:grid-cols-[1fr_0.85fr] lg:p-10">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-amber-200">Seller advertising</p>
          <h1 className="mt-3 max-w-3xl text-4xl font-extrabold leading-tight sm:text-5xl">
            Boost your products and reach more local buyers.
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-red-50">
            Sellers can pay to promote selected listings across marketplace search, category pages, and seasonal buyer sections.
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <Button to="/seller/sign-in" variant="gold">
              Start a Paid Boost
            </Button>
            <Button to="/sell" variant="secondary">
              Create Seller Account
            </Button>
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
          {[
            { icon: Megaphone, label: 'More visibility' },
            { icon: Target, label: 'Relevant buyers' },
            { icon: BarChart3, label: 'Performance reports' },
          ].map((item) => (
            <div className="rounded-lg bg-white/10 p-5" key={item.label}>
              <item.icon className="size-7 text-amber-200" aria-hidden="true" />
              <p className="mt-3 font-bold">{item.label}</p>
            </div>
          ))}
        </div>
      </div>

      <section className="py-12">
        <SectionTitle
          eyebrow="Boost plans"
          title="Choose a product promotion package"
          description="Mock pricing for the prototype. A payment gateway can be connected later for real checkout."
        />
        <div className="mb-6 rounded-lg border border-stone-200 bg-white p-4 text-sm text-stone-600 shadow-sm">
          {usdToNpr ? (
            <p>
              Live conversion: <span className="font-bold text-stone-950">1 USD = NPR {usdToNpr.toFixed(6)}</span>
              {updatedAt && <span> · Updated {updatedAt}</span>}
            </p>
          ) : (
            <p>{error || 'Loading live USD to NPR exchange rate...'}</p>
          )}
          <a className="mt-2 inline-flex font-semibold text-red-800 hover:text-red-900" href="https://www.exchangerate-api.com" rel="noreferrer" target="_blank">
            Rates by Exchange Rate API
          </a>
        </div>
        <div className="grid gap-5 lg:grid-cols-3">
          {boostPlans.map((plan) => (
            <article className="rounded-lg border border-stone-200 bg-white p-6 shadow-sm" key={plan.name}>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-stone-950">{plan.name}</h2>
                  <p className="mt-1 text-sm font-semibold text-stone-500">{plan.reach} promotion</p>
                </div>
                <Sparkles className="size-6 text-amber-500" aria-hidden="true" />
              </div>
              <Price amount={plan.nprPrice} className="mt-5" nprClassName="text-3xl font-extrabold text-red-800" />
              <ul className="mt-5 space-y-3">
                {plan.features.map((feature) => (
                  <li className="flex gap-2 text-sm leading-6 text-stone-600" key={feature}>
                    <BadgeCheck className="mt-0.5 size-4 shrink-0 text-red-800" aria-hidden="true" />
                    {feature}
                  </li>
                ))}
              </ul>
              <Button className="mt-6 w-full" to="/seller/sign-in">
                <Wallet className="size-4" aria-hidden="true" />
                Pay & Boost Product
              </Button>
            </article>
          ))}
        </div>
      </section>
    </section>
  )
}
