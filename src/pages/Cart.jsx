import { ShoppingCart } from 'lucide-react'
import Button from '../components/Button.jsx'
import CartItem from '../components/CartItem.jsx'
import EmptyState from '../components/EmptyState.jsx'
import Price from '../components/Price.jsx'
import SectionTitle from '../components/SectionTitle.jsx'
import { useCart } from '../context/CartContext.jsx'

export default function Cart() {
  const { items, total, clearCart } = useCart()

  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <SectionTitle eyebrow="Cart" title="Your shopping cart" description="Review products, update quantities, and see the total price in NPR and live USD." />
      {items.length === 0 ? (
        <EmptyState title="Your cart is empty" message="Add handmade, local, and cultural products from the marketplace." actionLabel="Browse Marketplace" actionTo="/marketplace" />
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
          <div className="space-y-4">
            {items.map((item) => <CartItem item={item} key={item.id} />)}
          </div>
          <aside className="h-fit rounded-lg border border-stone-200 bg-white p-5 shadow-sm lg:sticky lg:top-24">
            <div className="flex items-center gap-3">
              <div className="flex size-11 items-center justify-center rounded-lg bg-red-50 text-red-800">
                <ShoppingCart className="size-5" aria-hidden="true" />
              </div>
              <h2 className="text-lg font-bold text-stone-950">Order summary</h2>
            </div>
            <div className="mt-5 space-y-3 border-t border-stone-200 pt-5 text-sm">
              <div className="flex justify-between gap-4"><span>Subtotal</span><Price amount={total} className="text-right" nprClassName="font-semibold text-stone-900" /></div>
              <div className="flex justify-between"><span>Delivery</span><span>Calculated later</span></div>
              <div className="flex justify-between gap-4 border-t border-stone-200 pt-3 text-lg font-bold text-stone-950"><span>Total</span><Price amount={total} className="text-right" nprClassName="font-bold text-stone-950" /></div>
            </div>
            <Button className="mt-6 w-full" onClick={() => window.alert('Checkout is mocked for this hackathon prototype.')}>Checkout</Button>
            <Button className="mt-2 w-full" variant="ghost" onClick={clearCart}>Clear cart</Button>
          </aside>
        </div>
      )}
    </section>
  )
}
