import { useState } from 'react'
import Button from './Button.jsx'

export default function AuthForm({ title, description, fields, submitLabel, onSubmit }) {
  const [values, setValues] = useState({})

  const handleChange = (name, value) => setValues((current) => ({ ...current, [name]: value }))

  return (
    <div className="mx-auto max-w-2xl rounded-lg border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
      <div className="mb-6">
        <p className="text-sm font-bold uppercase tracking-[0.18em] text-red-800">Mock Authentication</p>
        <h1 className="mt-2 text-2xl font-bold text-stone-950 sm:text-3xl">{title}</h1>
        {description && <p className="mt-2 text-stone-600">{description}</p>}
      </div>
      <form className="grid gap-4 sm:grid-cols-2" onSubmit={(event) => {
        event.preventDefault()
        onSubmit(values)
      }}>
        {fields.map((field) => (
          <label className={field.full ? 'block sm:col-span-2' : 'block'} key={field.name}>
            <span className="text-sm font-semibold text-stone-700">{field.label}</span>
            {field.type === 'textarea' ? (
              <textarea className="mt-2 min-h-28 w-full rounded-lg border border-stone-200 px-3 py-3 outline-none focus:border-red-700 focus:ring-2 focus:ring-red-100" value={values[field.name] || ''} onChange={(event) => handleChange(field.name, event.target.value)} required={field.required !== false} />
            ) : (
              <input className="mt-2 min-h-11 w-full rounded-lg border border-stone-200 px-3 outline-none focus:border-red-700 focus:ring-2 focus:ring-red-100" value={values[field.name] || ''} onChange={(event) => handleChange(field.name, event.target.value)} type={field.type || 'text'} autoComplete={field.autoComplete} required={field.required !== false} />
            )}
          </label>
        ))}
        <div className="pt-2 sm:col-span-2">
          <Button className="w-full" type="submit">{submitLabel}</Button>
        </div>
      </form>
    </div>
  )
}
