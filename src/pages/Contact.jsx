import { Mail, MapPin, Phone } from 'lucide-react'
import { useState } from 'react'
import Button from '../components/Button.jsx'
import SectionTitle from '../components/SectionTitle.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { submitContactMessage } from '../services/contactApi.js'

const contactLocation = 'Everest Engineering College, Sanepa, Lalitpur, Nepal'
const mapUrl = `https://www.google.com/maps?q=${encodeURIComponent(contactLocation)}&output=embed`

export default function Contact() {
  const { user } = useAuth()
  const [values, setValues] = useState({ name: user?.name || '', email: user?.email || '', message: '' })
  const [status, setStatus] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  const updateValue = (key, value) => setValues((current) => ({ ...current, [key]: value }))

  const handleSubmit = async (event) => {
    event.preventDefault()
    setStatus(null)
    setSubmitting(true)

    try {
      await submitContactMessage({ ...values, userId: user?.id })
      setValues((current) => ({ ...current, message: '' }))
      setStatus({ type: 'success', text: 'Your message has been submitted. The NepShip team will review it soon.' })
    } catch (error) {
      setStatus({ type: 'error', text: error.message })
    } finally {
      setSubmitting(false)
    }
  }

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
      <form className="rounded-lg border border-stone-200 bg-white p-6 shadow-sm" onSubmit={handleSubmit}>
        <div className="grid gap-4">
          <label className="block">
            <span className="text-sm font-semibold text-stone-700">Name</span>
            <input className="mt-2 min-h-11 w-full rounded-lg border border-stone-200 px-3 outline-none focus:border-red-700 focus:ring-2 focus:ring-red-100" autoComplete="name" disabled={submitting} required value={values.name} onChange={(event) => updateValue('name', event.target.value)} />
          </label>
          <label className="block">
            <span className="text-sm font-semibold text-stone-700">Email</span>
            <input className="mt-2 min-h-11 w-full rounded-lg border border-stone-200 px-3 outline-none focus:border-red-700 focus:ring-2 focus:ring-red-100" autoComplete="email" disabled={submitting} required type="email" value={values.email} onChange={(event) => updateValue('email', event.target.value)} />
          </label>
          <label className="block">
            <span className="text-sm font-semibold text-stone-700">Message</span>
            <textarea className="mt-2 min-h-40 w-full rounded-lg border border-stone-200 px-3 py-3 outline-none focus:border-red-700 focus:ring-2 focus:ring-red-100" disabled={submitting} required value={values.message} onChange={(event) => updateValue('message', event.target.value)} />
          </label>
          {status && (
            <div className={`rounded-lg p-3 text-sm font-semibold ${status.type === 'error' ? 'bg-red-50 text-red-800' : 'bg-green-50 text-green-800'}`}>
              {status.text}
            </div>
          )}
          <Button disabled={submitting} type="submit">{submitting ? 'Submitting...' : 'Submit message'}</Button>
        </div>
      </form>
    </section>
  )
}
