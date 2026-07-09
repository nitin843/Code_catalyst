import { Minus, Plus, Trash2 } from 'lucide-react'
import { useCart } from '../context/CartContext.jsx'
import Price from './Price.jsx'

export default function CartItem({ item }) {
  const { updateQuantity, removeFromCart } = useCart()

  return (
    <div className="grid gap-4 rounded-lg border border-stone-200 bg-white p-4 shadow-sm sm:grid-cols-[112px_1fr_auto] sm:items-center">
      <img className="aspect-square w-full rounded-lg object-cover sm:w-28" src={item.image} alt={item.name} />
      <div>
        <h3 className="font-bold text-stone-950">{item.name}</h3>
        <p className="mt-1 text-sm text-stone-600">{item.sellerName}</p>
        <Price amount={item.price} className="mt-2" />
      </div>
      <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
        <div className="flex items-center rounded-lg border border-stone-200">
          <button className="flex size-11 items-center justify-center text-stone-700 hover:bg-stone-50" aria-label={`Decrease ${item.name} quantity`} onClick={() => updateQuantity(item.id, item.quantity - 1)} type="button">
            <Minus className="size-4" aria-hidden="true" />
          </button>
          <span className="w-10 text-center font-semibold">{item.quantity}</span>
          <button className="flex size-11 items-center justify-center text-stone-700 hover:bg-stone-50" aria-label={`Increase ${item.name} quantity`} onClick={() => updateQuantity(item.id, item.quantity + 1)} type="button">
            <Plus className="size-4" aria-hidden="true" />
          </button>
        </div>
        <button className="flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-semibold text-red-800 hover:bg-red-50" onClick={() => removeFromCart(item.id)} type="button">
          <Trash2 className="size-4" aria-hidden="true" />
          Remove
        </button>
      </div>
    </div>
  )
}
