// oxlint-disable react-refresh/only-export-components
import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { supabase } from '../lib/supabase.js'

const AuthContext = createContext(null)
const EMAIL_RATE_LIMIT_MESSAGE = 'Too many authentication emails were requested. Please wait a few minutes before trying again.'

const normalizeAuthError = (error, email) => {
  const message = error.message || 'Authentication failed. Please try again.'
  const lowerMessage = message.toLowerCase()

  if (lowerMessage.includes('email not confirmed')) {
    const confirmationError = new Error('This older account is still marked unconfirmed in Supabase. Delete and recreate it, or confirm it manually in Supabase Auth Users.')
    confirmationError.code = 'email_not_confirmed'
    confirmationError.email = email
    return confirmationError
  }

  if (lowerMessage.includes('email rate limit') || lowerMessage.includes('over_email_send_rate_limit')) {
    return new Error(EMAIL_RATE_LIMIT_MESSAGE)
  }

  return new Error(message)
}

const toAppUser = (supabaseUser) => {
  if (!supabaseUser) return null

  const metadata = supabaseUser.user_metadata || {}

  return {
    id: supabaseUser.id,
    email: supabaseUser.email,
    role: metadata.role || 'buyer',
    name: metadata.fullName || metadata.name || supabaseUser.email?.split('@')[0],
    phone: metadata.phone || '',
    location: metadata.location || '',
    preferredLocation: metadata.preferredLocation || '',
    interests: metadata.interests || '',
    shopName: metadata.shopName || '',
    category: metadata.category || '',
    description: metadata.description || '',
  }
}

const ensureRole = async (profile, role) => {
  if (profile.role !== role) {
    await supabase.auth.signOut()
    throw new Error(`This account is registered as a ${profile.role}. Please use the ${profile.role} sign in page.`)
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true

    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return
      setUser(toAppUser(data.session?.user))
      setLoading(false)
    })

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(toAppUser(session?.user))
      setLoading(false)
    })

    return () => {
      mounted = false
      listener.subscription.unsubscribe()
    }
  }, [])

  const signIn = async (role, values) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: values.email,
      password: values.password,
    })

    if (error) throw normalizeAuthError(error, values.email)

    const profile = toAppUser(data.user)

    await ensureRole(profile, role)

    setUser(profile)
    return profile
  }

  const signUp = async (role, values) => {
    if (values.password !== values.confirmPassword) {
      throw new Error('Passwords do not match.')
    }

    const metadata = {
      role,
      fullName: values.fullName,
      phone: values.phone,
      location: values.location,
      preferredLocation: values.preferredLocation,
      interests: values.interests,
      shopName: values.shopName,
      category: values.category,
      description: values.description,
    }

    const { data, error } = await supabase.auth.signUp({
      email: values.email,
      password: values.password,
      options: {
        data: metadata,
      },
    })

    if (error) throw normalizeAuthError(error, values.email)

    if (data.session) {
      const profile = toAppUser(data.user)
      await ensureRole(profile, role)
      setUser(profile)

      return {
        profile,
        message: 'Account created successfully.',
      }
    }

    const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
      email: values.email,
      password: values.password,
    })

    if (signInError) throw normalizeAuthError(signInError, values.email)

    const profile = toAppUser(signInData.user)
    await ensureRole(profile, role)
    setUser(profile)

    return {
      profile,
      message: 'Account created successfully.',
    }
  }

  const signOut = async () => {
    await supabase.auth.signOut()
    setUser(null)
  }

  const value = useMemo(() => ({ user, loading, signIn, signUp, signOut }), [user, loading])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)
