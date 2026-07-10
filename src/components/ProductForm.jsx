import { useMemo, useState } from 'react'
import { listingCategories, getSubcategoriesForPrimary } from '../data/listingCategories.js'
import { productTypes } from '../data/products.js'
import { generateListingWithAi } from '../services/listingAssistantApi.js'
import Button from './Button.jsx'

const firstCategory = listingCategories[0]

const initialValues = {
  imageFile: null,
  sellerDescription: '',
  name: '',
  category: firstCategory.primary,
  subcategory: firstCategory.subcategories[0],
  materials: '',
  description: '',
  tags: '',
  originPlace: '',
  productionTime: '',
  type: productTypes[0],
  price: '',
  stock: '',
}

const listingToPreview = (listing) => ({
  title: listing.title,
  primary: listing.category.primary,
  subcategory: listing.category.subcategory,
  materials: listing.materials.join(', '),
  description: listing.description,
  tags: listing.tags.join(', '),
  originPlace: listing.origin.place || '',
  productionTime: listing.production_time || '',
  clarificationNeeded: listing.clarification_needed,
})

export default function ProductForm({ disabled = false, onSubmit }) {
  const [values, setValues] = useState(initialValues)
  const [status, setStatus] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [generating, setGenerating] = useState(false)
  const [aiPreview, setAiPreview] = useState(null)
  const currentSubcategories = useMemo(() => getSubcategoriesForPrimary(values.category), [values.category])
  const previewSubcategories = useMemo(() => aiPreview ? getSubcategoriesForPrimary(aiPreview.primary) : [], [aiPreview])
  const canGenerate = !disabled && !submitting && !generating && (values.imageFile || values.sellerDescription.trim())

  const updateValue = (key, value) => {
    setValues((current) => {
      if (key === 'category') {
        const subcategories = getSubcategoriesForPrimary(value)
        return { ...current, category: value, subcategory: subcategories[0] || '' }
      }

      return { ...current, [key]: value }
    })
  }

  const updatePreview = (key, value) => {
    setAiPreview((current) => {
      if (!current) return current
      if (key === 'primary') {
        const subcategories = getSubcategoriesForPrimary(value)
        return { ...current, primary: value, subcategory: subcategories[0] || '' }
      }

      return { ...current, [key]: value }
    })
  }

  const handleGenerateListing = async () => {
    if (!canGenerate) return

    setStatus(null)
    setGenerating(true)

    try {
      const result = await generateListingWithAi({
        imageFile: values.imageFile,
        sellerDescription: values.sellerDescription,
      })
      setAiPreview(listingToPreview(result.listing))
      if (result.source === 'fallback') {
        setStatus({ type: 'success', text: 'Draft generated from the seller description. Add the OpenAI API key in Supabase for full image analysis.' })
      }
    } catch (error) {
      setStatus({ type: 'error', text: error.message || 'We could not generate the listing. Please check the product details and try again.' })
    } finally {
      setGenerating(false)
    }
  }

  const handleApplyPreview = () => {
    if (!aiPreview) return

    setValues((current) => ({
      ...current,
      name: aiPreview.title,
      category: aiPreview.primary,
      subcategory: aiPreview.subcategory,
      materials: aiPreview.materials,
      description: aiPreview.description,
      tags: aiPreview.tags,
      originPlace: aiPreview.originPlace,
      productionTime: aiPreview.productionTime,
    }))
    setAiPreview(null)
    setStatus({ type: 'success', text: 'AI listing applied. Review the form before publishing.' })
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!onSubmit) return

    setStatus(null)
    setSubmitting(true)

    try {
      await onSubmit(values)
      setValues(initialValues)
      setAiPreview(null)
      event.currentTarget.reset()
      setStatus({ type: 'success', text: 'Product uploaded and published to the marketplace.' })
    } catch (error) {
      setStatus({ type: 'error', text: error.message || 'Unable to add product.' })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form className="grid gap-4 rounded-lg border border-stone-200 bg-white p-5 shadow-sm md:grid-cols-2" onSubmit={handleSubmit}>
      <label className="block md:col-span-2">
        <span className="text-sm font-semibold text-stone-700">Product image</span>
        <input accept="image/*" className="mt-2 min-h-11 w-full rounded-lg border border-stone-200 px-3 py-2 file:mr-3 file:rounded-md file:border-0 file:bg-red-50 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-red-800 hover:file:bg-red-100" disabled={disabled || submitting} type="file" onChange={(event) => updateValue('imageFile', event.target.files?.[0] || null)} required />
      </label>

      <label className="block md:col-span-2">
        <span className="text-sm font-semibold text-stone-700">Seller description</span>
        <textarea className="mt-2 min-h-28 w-full rounded-lg border border-stone-200 px-3 py-3 outline-none focus:border-red-700 focus:ring-2 focus:ring-red-100" disabled={disabled || submitting} placeholder="Write or paste your product details in Nepali, English, or mixed language." value={values.sellerDescription} onChange={(event) => updateValue('sellerDescription', event.target.value)} />
      </label>

      <div className="flex flex-wrap items-center gap-3 md:col-span-2">
        <Button disabled={!canGenerate} onClick={handleGenerateListing} type="button" variant="secondary">
          {generating ? 'Generating listing...' : 'Rewrite with AI'}
        </Button>
        <p className="text-sm text-stone-500">Upload an image or add a seller description to enable AI assistance.</p>
      </div>

      {aiPreview && (
        <section className="rounded-lg border border-amber-200 bg-amber-50 p-4 md:col-span-2">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-stone-950">AI-generated listing preview</h2>
              <p className="mt-1 text-sm text-stone-600">Edit anything below before applying it to the product form.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button disabled={generating} onClick={handleApplyPreview} type="button">Apply to Listing</Button>
              <Button disabled={generating} onClick={handleGenerateListing} type="button" variant="secondary">{generating ? 'Generating...' : 'Try Again'}</Button>
              <Button disabled={generating} onClick={() => setAiPreview(null)} type="button" variant="secondary">Cancel</Button>
            </div>
          </div>

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <label className="block">
              <span className="text-sm font-semibold text-stone-700">Title</span>
              <input className="mt-2 min-h-11 w-full rounded-lg border border-amber-200 bg-white px-3 outline-none focus:border-red-700 focus:ring-2 focus:ring-red-100" value={aiPreview.title} onChange={(event) => updatePreview('title', event.target.value)} />
            </label>
            <label className="block">
              <span className="text-sm font-semibold text-stone-700">Primary category</span>
              <select className="mt-2 min-h-11 w-full rounded-lg border border-amber-200 bg-white px-3 outline-none focus:border-red-700 focus:ring-2 focus:ring-red-100" value={aiPreview.primary} onChange={(event) => updatePreview('primary', event.target.value)}>
                {listingCategories.map((category) => <option key={category.primary}>{category.primary}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="text-sm font-semibold text-stone-700">Subcategory</span>
              <select className="mt-2 min-h-11 w-full rounded-lg border border-amber-200 bg-white px-3 outline-none focus:border-red-700 focus:ring-2 focus:ring-red-100" value={aiPreview.subcategory} onChange={(event) => updatePreview('subcategory', event.target.value)}>
                {previewSubcategories.map((subcategory) => <option key={subcategory}>{subcategory}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="text-sm font-semibold text-stone-700">Materials</span>
              <input className="mt-2 min-h-11 w-full rounded-lg border border-amber-200 bg-white px-3 outline-none focus:border-red-700 focus:ring-2 focus:ring-red-100" value={aiPreview.materials} onChange={(event) => updatePreview('materials', event.target.value)} />
            </label>
            <label className="block md:col-span-2">
              <span className="text-sm font-semibold text-stone-700">Product description</span>
              <textarea className="mt-2 min-h-28 w-full rounded-lg border border-amber-200 bg-white px-3 py-3 outline-none focus:border-red-700 focus:ring-2 focus:ring-red-100" value={aiPreview.description} onChange={(event) => updatePreview('description', event.target.value)} />
            </label>
            <label className="block">
              <span className="text-sm font-semibold text-stone-700">Tags</span>
              <input className="mt-2 min-h-11 w-full rounded-lg border border-amber-200 bg-white px-3 outline-none focus:border-red-700 focus:ring-2 focus:ring-red-100" value={aiPreview.tags} onChange={(event) => updatePreview('tags', event.target.value)} />
            </label>
            <label className="block">
              <span className="text-sm font-semibold text-stone-700">Place of origin</span>
              <input className="mt-2 min-h-11 w-full rounded-lg border border-amber-200 bg-white px-3 outline-none focus:border-red-700 focus:ring-2 focus:ring-red-100" value={aiPreview.originPlace} onChange={(event) => updatePreview('originPlace', event.target.value)} />
            </label>
            <label className="block">
              <span className="text-sm font-semibold text-stone-700">Production time</span>
              <input className="mt-2 min-h-11 w-full rounded-lg border border-amber-200 bg-white px-3 outline-none focus:border-red-700 focus:ring-2 focus:ring-red-100" value={aiPreview.productionTime} onChange={(event) => updatePreview('productionTime', event.target.value)} />
            </label>
          </div>

          {aiPreview.clarificationNeeded.length > 0 && (
            <div className="mt-4 rounded-lg bg-white p-4">
              <h3 className="font-bold text-stone-950">Add more details for a stronger listing</h3>
              <ul className="mt-3 grid gap-2 text-sm text-stone-700 sm:grid-cols-2">
                {aiPreview.clarificationNeeded.map((item) => (
                  <li className="flex gap-2" key={item}>
                    <input className="mt-1 size-4 rounded border-stone-300" readOnly type="checkbox" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}

      <label className="block">
        <span className="text-sm font-semibold text-stone-700">Title</span>
        <input className="mt-2 min-h-11 w-full rounded-lg border border-stone-200 px-3 outline-none focus:border-red-700 focus:ring-2 focus:ring-red-100" disabled={disabled || submitting} placeholder="Example: Handmade Dhaka shoulder bag" value={values.name} onChange={(event) => updateValue('name', event.target.value)} required />
      </label>
      <label className="block">
        <span className="text-sm font-semibold text-stone-700">Price in NPR</span>
        <input className="mt-2 min-h-11 w-full rounded-lg border border-stone-200 px-3 outline-none focus:border-red-700 focus:ring-2 focus:ring-red-100" disabled={disabled || submitting} min="0" placeholder="1500" type="number" value={values.price} onChange={(event) => updateValue('price', event.target.value)} required />
      </label>
      <label className="block">
        <span className="text-sm font-semibold text-stone-700">Primary category</span>
        <select className="mt-2 min-h-11 w-full rounded-lg border border-stone-200 bg-white px-3 outline-none focus:border-red-700 focus:ring-2 focus:ring-red-100" disabled={disabled || submitting} value={values.category} onChange={(event) => updateValue('category', event.target.value)}>
          {listingCategories.map((category) => <option key={category.primary}>{category.primary}</option>)}
        </select>
      </label>
      <label className="block">
        <span className="text-sm font-semibold text-stone-700">Subcategory</span>
        <select className="mt-2 min-h-11 w-full rounded-lg border border-stone-200 bg-white px-3 outline-none focus:border-red-700 focus:ring-2 focus:ring-red-100" disabled={disabled || submitting} value={values.subcategory} onChange={(event) => updateValue('subcategory', event.target.value)}>
          {currentSubcategories.map((subcategory) => <option key={subcategory}>{subcategory}</option>)}
        </select>
      </label>
      <label className="block">
        <span className="text-sm font-semibold text-stone-700">Product type</span>
        <select className="mt-2 min-h-11 w-full rounded-lg border border-stone-200 bg-white px-3 outline-none focus:border-red-700 focus:ring-2 focus:ring-red-100" disabled={disabled || submitting} value={values.type} onChange={(event) => updateValue('type', event.target.value)}>
          {productTypes.map((type) => <option key={type}>{type}</option>)}
        </select>
      </label>
      <label className="block">
        <span className="text-sm font-semibold text-stone-700">Stock</span>
        <input className="mt-2 min-h-11 w-full rounded-lg border border-stone-200 px-3 outline-none focus:border-red-700 focus:ring-2 focus:ring-red-100" disabled={disabled || submitting} min="0" placeholder="12" step="1" type="number" value={values.stock} onChange={(event) => updateValue('stock', event.target.value)} required />
      </label>
      <label className="block">
        <span className="text-sm font-semibold text-stone-700">Materials</span>
        <input className="mt-2 min-h-11 w-full rounded-lg border border-stone-200 px-3 outline-none focus:border-red-700 focus:ring-2 focus:ring-red-100" disabled={disabled || submitting} placeholder="Dhaka fabric, cotton lining" value={values.materials} onChange={(event) => updateValue('materials', event.target.value)} />
      </label>
      <label className="block">
        <span className="text-sm font-semibold text-stone-700">Tags</span>
        <input className="mt-2 min-h-11 w-full rounded-lg border border-stone-200 px-3 outline-none focus:border-red-700 focus:ring-2 focus:ring-red-100" disabled={disabled || submitting} placeholder="Dhaka bag, Nepali handmade, artisan bag" value={values.tags} onChange={(event) => updateValue('tags', event.target.value)} />
      </label>
      <label className="block">
        <span className="text-sm font-semibold text-stone-700">Place of origin</span>
        <input className="mt-2 min-h-11 w-full rounded-lg border border-stone-200 px-3 outline-none focus:border-red-700 focus:ring-2 focus:ring-red-100" disabled={disabled || submitting} placeholder="Terhathum" value={values.originPlace} onChange={(event) => updateValue('originPlace', event.target.value)} />
      </label>
      <label className="block">
        <span className="text-sm font-semibold text-stone-700">Production time</span>
        <input className="mt-2 min-h-11 w-full rounded-lg border border-stone-200 px-3 outline-none focus:border-red-700 focus:ring-2 focus:ring-red-100" disabled={disabled || submitting} placeholder="Approximately three days" value={values.productionTime} onChange={(event) => updateValue('productionTime', event.target.value)} />
      </label>
      <label className="block md:col-span-2">
        <span className="text-sm font-semibold text-stone-700">Product description</span>
        <textarea className="mt-2 min-h-28 w-full rounded-lg border border-stone-200 px-3 py-3 outline-none focus:border-red-700 focus:ring-2 focus:ring-red-100" disabled={disabled || submitting} placeholder="Buyer-friendly listing description." value={values.description} onChange={(event) => updateValue('description', event.target.value)} required />
      </label>
      {status && (
        <div className={`rounded-lg p-3 text-sm font-semibold md:col-span-2 ${status.type === 'error' ? 'bg-red-50 text-red-800' : 'bg-green-50 text-green-800'}`}>
          {status.text}
        </div>
      )}
      <div className="md:col-span-2">
        <Button disabled={disabled || submitting} type="submit">{submitting ? 'Uploading...' : 'Add Product'}</Button>
      </div>
    </form>
  )
}
