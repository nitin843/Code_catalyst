import Button from './Button.jsx'

export default function ProductForm() {
  return (
    <form className="grid gap-4 rounded-lg border border-stone-200 bg-white p-5 shadow-sm md:grid-cols-2" onSubmit={(event) => event.preventDefault()}>
      <label className="block">
        <span className="text-sm font-semibold text-stone-700">Product name</span>
        <input className="mt-2 min-h-11 w-full rounded-lg border border-stone-200 px-3 outline-none focus:border-red-700 focus:ring-2 focus:ring-red-100" placeholder="Example: Handmade purse" />
      </label>
      <label className="block">
        <span className="text-sm font-semibold text-stone-700">Price in NPR</span>
        <input className="mt-2 min-h-11 w-full rounded-lg border border-stone-200 px-3 outline-none focus:border-red-700 focus:ring-2 focus:ring-red-100" min="0" placeholder="1500" type="number" />
      </label>
      <label className="block">
        <span className="text-sm font-semibold text-stone-700">Category</span>
        <select className="mt-2 min-h-11 w-full rounded-lg border border-stone-200 bg-white px-3 outline-none focus:border-red-700 focus:ring-2 focus:ring-red-100">
          <option>Handmade Crafts</option>
          <option>Traditional Clothing</option>
          <option>Jewelry</option>
          <option>Local Food</option>
          <option>Home Decor</option>
        </select>
      </label>
      <label className="block">
        <span className="text-sm font-semibold text-stone-700">Stock</span>
        <input className="mt-2 min-h-11 w-full rounded-lg border border-stone-200 px-3 outline-none focus:border-red-700 focus:ring-2 focus:ring-red-100" min="0" placeholder="12" type="number" />
      </label>
      <label className="block md:col-span-2">
        <span className="text-sm font-semibold text-stone-700">Description</span>
        <textarea className="mt-2 min-h-28 w-full rounded-lg border border-stone-200 px-3 py-3 outline-none focus:border-red-700 focus:ring-2 focus:ring-red-100" placeholder="Tell buyers about material, process, and care instructions." />
      </label>
      <div className="md:col-span-2">
        <Button type="submit">Add Product</Button>
      </div>
    </form>
  )
}
