// oxlint-disable react-refresh/only-export-components
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { syncCartItem, syncCartQuantity } from '../services/checkoutApi.js'

const CartContext = createContext(null)
const STORAGE_KEY = 'nepal-market-cart'

export function CartProvider({ children }) {
  const [syncError, setSyncError] = useState('')
  const [items, setItems] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY)
    return saved ? JSON.parse(saved) : []
  })

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  }, [items])

  const addToCart = useCallback((product, quantity = 1) => {
    setSyncError('')
    setItems((current) => {
      const existing = current.find((item) => item.id === product.id)
      if (existing) {
        return current.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + quantity } : item,
        )
      }
      return [...current, { ...product, quantity }]
    })
    syncCartItem(product, quantity).catch(() => {
      setSyncError('Saved locally, but Supabase cart sync failed. Please check your connection or Supabase setup.')
    })
  }, [])

  const updateQuantity = useCallback((productId, quantity) => {
    if (quantity < 1) return
    setSyncError('')
    setItems((current) =>
      current.map((item) => (item.id === productId ? { ...item, quantity } : item)),
    )
    const item = items.find((currentItem) => currentItem.id === productId)
    if (item) {
      syncCartQuantity(item, quantity).catch(() => {
        setSyncError('Quantity changed locally, but Supabase cart sync failed.')
      })
    }
  }, [items])

  const removeFromCart = useCallback((productId) => {
    setSyncError('')
    const item = items.find((currentItem) => currentItem.id === productId)
    setItems((current) => current.filter((item) => item.id !== productId))
    if (item) {
      syncCartQuantity(item, 0).catch(() => {
        setSyncError('Item removed locally, but Supabase cart sync failed.')
      })
    }
  }, [items])

  const clearCart = useCallback(() => setItems([]), [])

  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0)

  const value = useMemo(
    () => ({ items, addToCart, updateQuantity, removeFromCart, clearCart, total, itemCount, syncError }),
    [items, addToCart, updateQuantity, removeFromCart, clearCart, total, itemCount, syncError],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export const useCart = () => useContext(CartContext)
