import { Mail, MapPin, Phone } from 'lucide-react'
import Button from '../components/Button.jsx'
import SectionTitle from '../components/SectionTitle.jsx'

const contactLocation = 'Everest Engineering College, Sanepa, Lalitpur, Nepal'
const mapUrl = `https://www.google.com/maps?q=${encodeURIComponent(contactLocation)}&output=embed`

export default function Contact() {
  return (
    <section className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 lg:grid-cols-[0.85fr_1.15fr] lg:px-8">
      <div>
        <SectionTitle eyebrow="Contact" title="Talk to the marketplace team" description="Send a message about buyer support, seller onboarding, or partnership ideas." />
        <div className="space-y-3 rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
          <p className="flex items-center gap-3 text-stone-700"><Mail className="size-5 text-red-800" aria-hidden="true" /> nepship01@gmail.com</p>
          <p className="flex items-center gap-3 text-stone-700"><Phone className="size-5 text-red-800" aria-hidden="true" /> +977 9749887055</p>
          <p className="flex items-center gap-3 text-stone-700"><MapPin className="size-5 text-red-800" aria-hidden="true" /> Everest Engineering College, Sanepa, Lalitpur</p>
        </div>
        <div className="mt-5 overflow-hidden rounded-lg border border-stone-200 bg-white shadow-sm">
          <iframe
            className="aspect-[4/3] w-full"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            src={mapUrl}
            title="NepShip Everest Engineering College, Sanepa, Lalitpur location"
          />
        </div>
      </div>
      <form className="rounded-lg border border-stone-200 bg-white p-6 shadow-sm" onSubmit={(event) => {
        event.preventDefault()
        window.alert('Message submitted in mock mode.')
      }}>
        <div className="grid gap-4">
          <label className="block">
            <span className="text-sm font-semibold text-stone-700">Name</span>
            <input className="mt-2 min-h-11 w-full rounded-lg border border-stone-200 px-3 outline-none focus:border-red-700 focus:ring-2 focus:ring-red-100" autoComplete="name" required />
          </label>
          <label className="block">
            <span className="text-sm font-semibold text-stone-700">Email</span>
            <input className="mt-2 min-h-11 w-full rounded-lg border border-stone-200 px-3 outline-none focus:border-red-700 focus:ring-2 focus:ring-red-100" autoComplete="email" required type="email" />
          </label>
          <label className="block">
            <span className="text-sm font-semibold text-stone-700">Message</span>
            <textarea className="mt-2 min-h-40 w-full rounded-lg border border-stone-200 px-3 py-3 outline-none focus:border-red-700 focus:ring-2 focus:ring-red-100" required />
          </label>
          <Button type="submit">Submit message</Button>
        </div>
      </form>
    </section>
  )
}
