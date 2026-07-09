// oxlint-disable react-refresh/only-export-components
import { createContext, useContext, useEffect, useMemo, useState } from 'react'

const AuthContext = createContext(null)
const STORAGE_KEY = 'nepal-market-auth'

const defaultProfiles = {
  buyer: {
    name: 'Demo Buyer',
    email: 'buyer@local.test',
    location: 'Kathmandu',
    preferredLocation: 'Lalitpur',
    interests: 'Traditional clothing, Local food',
  },
  seller: {
    name: 'Demo Seller',
    email: 'seller@local.test',
    location: 'Pokhara',
    shopName: 'Himalayan Handmade Co.',
    category: 'Handmade Crafts',
    description: 'Small local shop for handmade Nepali products.',
  },
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY)
    return saved ? JSON.parse(saved) : null
  })

  useEffect(() => {
    if (user) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(user))
    } else {
      localStorage.removeItem(STORAGE_KEY)
    }
  }, [user])

  const signIn = (role, values) => {
    const profile = {
      ...defaultProfiles[role],
      email: values.email || defaultProfiles[role].email,
      role,
    }
    setUser(profile)
    return profile
  }

  const signUp = (role, values) => {
    const profile = {
      ...values,
      name: values.fullName,
      role,
    }
    setUser(profile)
    return profile
  }

  const signOut = () => setUser(null)

  const value = useMemo(() => ({ user, signIn, signUp, signOut }), [user])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)
