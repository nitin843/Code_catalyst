import { ShoppingCart } from 'lucide-react'
import { useMemo, useState } from 'react'
import Button from '../components/Button.jsx'
import CartItem from '../components/CartItem.jsx'
import EmptyState from '../components/EmptyState.jsx'
import Price from '../components/Price.jsx'
import SectionTitle from '../components/SectionTitle.jsx'
import { useCart } from '../context/CartContext.jsx'
import { createOrder } from '../services/checkoutApi.js'

export default function Cart() {
  const { items, total, clearCart, syncError } = useCart()
  const [checkoutValues, setCheckoutValues] = useState({
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    street: '',
    city: '',
    district: '',
    paymentMethod: 'cash_on_delivery',
    customerNote: '',
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [checkoutMessage, setCheckoutMessage] = useState(null)
  const shippingFee = 0
  const discount = 0
  const totalAmount = useMemo(() => total + shippingFee - discount, [total])

  const updateCheckoutValue = (name, value) => {
    setCheckoutValues((current) => ({ ...current, [name]: value }))
  }

  const handleCheckout = async (event) => {
    event.preventDefault()
    if (isSubmitting) return

    setCheckoutMessage(null)

    if (items.length === 0) {
      setCheckoutMessage({ type: 'error', text: 'Your cart is empty.' })
      return
    }

    const requiredValues = [
      checkoutValues.customerName,
      checkoutValues.customerPhone,
      checkoutValues.street,
      checkoutValues.city,
      checkoutValues.district,
    ]

    if (requiredValues.some((value) => !value.trim())) {
      setCheckoutMessage({ type: 'error', text: 'Please fill in all required checkout fields.' })
      return
    }

    setIsSubmitting(true)

    try {
      const result = await createOrder({
        customer: {
          name: checkoutValues.customerName.trim(),
          email: checkoutValues.customerEmail.trim() || null,
          phone: checkoutValues.customerPhone.trim(),
          shipping_address: {
            street: checkoutValues.street.trim(),
            city: checkoutValues.city.trim(),
            district: checkoutValues.district.trim(),
          },
          payment_method: checkoutValues.paymentMethod,
          note: checkoutValues.customerNote.trim() || null,
        },
        items,
        totals: {
          subtotal: total,
          shipping_fee: shippingFee,
          discount,
          total_amount: totalAmount,
        },
      })

      clearCart()
      setCheckoutMessage({ type: 'success', text: `Order saved successfully. Order number: ${result.order_number}` })
    } catch {
      setCheckoutMessage({ type: 'error', text: 'Unable to save your order. Please check Supabase setup and try again.' })
    } finally {
      setIsSubmitting(false)
    }
  }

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
              <div className="flex justify-between gap-4"><span>Delivery</span><Price amount={shippingFee} className="text-right" nprClassName="font-semibold text-stone-900" /></div>
              <div className="flex justify-between gap-4 border-t border-stone-200 pt-3 text-lg font-bold text-stone-950"><span>Total</span><Price amount={totalAmount} className="text-right" nprClassName="font-bold text-stone-950" /></div>
            </div>
            {syncError && <p className="mt-4 rounded-lg bg-amber-50 p-3 text-sm font-semibold text-amber-800">{syncError}</p>}
            <Button className="mt-2 w-full" variant="ghost" onClick={clearCart}>Clear cart</Button>
          </aside>
          <form className="rounded-lg border border-stone-200 bg-white p-5 shadow-sm lg:col-span-2" onSubmit={handleCheckout}>
            <h2 className="text-lg font-bold text-stone-950">Checkout details</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[
                ['customerName', 'Full name', 'text', true],
                ['customerEmail', 'Email', 'email', false],
                ['customerPhone', 'Phone number', 'tel', true],
                ['street', 'Street address', 'text', true],
                ['city', 'City', 'text', true],
                ['district', 'District', 'text', true],
              ].map(([name, label, type, required]) => (
                <label className="block" key={name}>
                  <span className="text-sm font-semibold text-stone-700">{label}{required && ' *'}</span>
                  <input className="mt-2 min-h-11 w-full rounded-lg border border-stone-200 px-3 outline-none focus:border-red-700 focus:ring-2 focus:ring-red-100" value={checkoutValues[name]} onChange={(event) => updateCheckoutValue(name, event.target.value)} required={required} type={type} />
                </label>
              ))}
              <label className="block">
                <span className="text-sm font-semibold text-stone-700">Payment method</span>
                <select className="mt-2 min-h-11 w-full rounded-lg border border-stone-200 px-3 outline-none focus:border-red-700 focus:ring-2 focus:ring-red-100" value={checkoutValues.paymentMethod} onChange={(event) => updateCheckoutValue('paymentMethod', event.target.value)}>
                  <option value="cash_on_delivery">Cash on delivery</option>
                  <option value="digital_wallet">Digital wallet</option>
                  <option value="bank_transfer">Bank transfer</option>
                </select>
              </label>
              <label className="block sm:col-span-2">
                <span className="text-sm font-semibold text-stone-700">Customer note</span>
                <textarea className="mt-2 min-h-24 w-full rounded-lg border border-stone-200 px-3 py-3 outline-none focus:border-red-700 focus:ring-2 focus:ring-red-100" value={checkoutValues.customerNote} onChange={(event) => updateCheckoutValue('customerNote', event.target.value)} />
              </label>
            </div>
            {checkoutMessage && (
              <p className={`mt-4 rounded-lg p-3 text-sm font-semibold ${checkoutMessage.type === 'success' ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'}`}>
                {checkoutMessage.text}
              </p>
            )}
            <Button className="mt-5 w-full sm:w-auto" disabled={isSubmitting} type="submit">
              {isSubmitting ? 'Saving order...' : 'Place Order'}
            </Button>
          </form>
        </div>
      )}
    </section>
  )
}
