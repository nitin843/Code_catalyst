import { Brush, Gem, Home, Leaf, Palette, Shirt, Soup, Trees } from 'lucide-react'
import { Link } from 'react-router-dom'

const iconMap = {
  'Handmade Crafts': Brush,
  'Traditional Clothing': Shirt,
  Jewelry: Gem,
  'Local Food': Soup,
  'Home Decor': Home,
  'Organic Products': Leaf,
  'Art & Paintings': Palette,
  'Bamboo & Wood Products': Trees,
}

export default function CategoryCard({ category }) {
  const Icon = iconMap[category.name] || Brush

  return (
    <Link className={`group block rounded-lg border bg-white p-5 shadow-sm transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-md ${category.accent}`} to={`/categories/${category.id}`}>
      <div className="mb-5 flex size-12 items-center justify-center rounded-lg bg-white/75 text-red-800">
        <Icon className="size-6" aria-hidden="true" />
      </div>
      <h3 className="font-bold text-stone-950">{category.name}</h3>
      <p className="mt-2 text-sm leading-6 text-stone-600">{category.description}</p>
    </Link>
  )
}
