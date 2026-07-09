import { Menu, ShoppingBag, UserRound, X } from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { useCart } from '../context/CartContext.jsx'
import Button from './Button.jsx'
import Logo from './Logo.jsx'

const navItems = [
  { to: '/', label: 'Home' },
  { to: '/marketplace', label: 'Marketplace' },
  { to: '/sell', label: 'Sell' },
  { to: '/advertise-products', label: 'Advertise' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
]

function NavItems({ onClick }) {
  return navItems.map((item) => (
    <NavLink
      className={({ isActive }) => `rounded-lg px-3 py-2 text-sm font-semibold transition hover:bg-red-50 hover:text-red-800 ${isActive ? 'text-red-800' : 'text-stone-700'}`}
      key={item.to}
      onClick={onClick}
      to={item.to}
    >
      {item.label}
    </NavLink>
  ))
}

function AuthLinks({ onClick }) {
  return (
    <div className="flex flex-col gap-2 sm:flex-row">
      <Link className="flex min-h-11 items-center justify-center rounded-lg px-3 text-sm font-semibold text-stone-700 hover:bg-stone-100" onClick={onClick} to="/buyer/sign-in">
        Sign In
      </Link>
      <Link className="flex min-h-11 items-center justify-center rounded-lg bg-red-800 px-4 text-sm font-semibold text-white hover:bg-red-900" onClick={onClick} to="/buyer/sign-up">
        Sign Up
      </Link>
    </div>
  )
}

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const { user, signOut } = useAuth()
  const { itemCount } = useCart()

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200 bg-white/95 backdrop-blur">
      <nav className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8" aria-label="Main navigation">
        <Link className="flex items-center" to="/">
          <Logo className="h-12 sm:h-14" />
        </Link>
        <div className="hidden items-center gap-1 lg:flex">
          <NavItems />
        </div>
        <div className="hidden items-center gap-3 lg:flex">
          <Link className="relative flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-semibold text-stone-700 hover:bg-stone-100" to="/cart">
            <ShoppingBag className="size-5" aria-hidden="true" />
            Cart
            {itemCount > 0 && <span className="rounded-full bg-amber-500 px-2 py-0.5 text-xs text-stone-950">{itemCount}</span>}
          </Link>
          {user ? (
            <>
              <Button to="/dashboard" variant="secondary">
                <UserRound className="size-4" aria-hidden="true" />
                Dashboard
              </Button>
              <Button onClick={signOut} variant="ghost">Sign Out</Button>
            </>
          ) : (
            <AuthLinks />
          )}
        </div>
        <button className="flex size-11 items-center justify-center rounded-lg text-stone-700 hover:bg-stone-100 lg:hidden" aria-label="Toggle menu" onClick={() => setOpen((value) => !value)} type="button">
          {open ? <X className="size-6" aria-hidden="true" /> : <Menu className="size-6" aria-hidden="true" />}
        </button>
      </nav>
      {open && (
        <div className="border-t border-stone-200 bg-white px-4 py-4 lg:hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-2">
            <NavItems onClick={() => setOpen(false)} />
            <Link className="flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-semibold text-stone-700 hover:bg-stone-100" onClick={() => setOpen(false)} to="/cart">
              <ShoppingBag className="size-5" aria-hidden="true" />
              Cart {itemCount > 0 && `(${itemCount})`}
            </Link>
            {user ? (
              <div className="grid gap-2 pt-2">
                <Button to="/dashboard" variant="secondary" onClick={() => setOpen(false)}>Dashboard</Button>
                <Button onClick={() => { signOut(); setOpen(false) }} variant="ghost">Sign Out</Button>
              </div>
            ) : (
              <AuthLinks onClick={() => setOpen(false)} />
            )}
          </div>
        </div>
      )}
    </header>
  )
}
