import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { signIn as authSignIn, signOut as authSignOut } from '../lib/auth'
import { getRestaurantByOwner } from '../lib/restaurantQueries'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [restaurant, setRestaurant] = useState(null)
  const [loading, setLoading] = useState(true)

  async function loadRestaurant(userId) {
    try {
      const r = await getRestaurantByOwner(userId)
      setRestaurant(r ?? null)
    } catch {
      setRestaurant(null)
    }
  }

  async function refreshRestaurant() {
    const { data: { session } } = await supabase.auth.getSession()
    if (session?.user) await loadRestaurant(session.user.id)
  }

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      const u = session?.user ?? null
      setUser(u)
      if (u) await loadRestaurant(u.id)
      setLoading(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      const u = session?.user ?? null
      setUser(u)
      if (!u) setRestaurant(null)
    })

    return () => subscription.unsubscribe()
  }, [])

  async function signIn(email, password) {
    const data = await authSignIn(email, password)
    return data
  }

  async function signOut() {
    await authSignOut()
    setRestaurant(null)
  }

  return (
    <AuthContext.Provider value={{ user, restaurant, restaurantId: restaurant?.id ?? null, loading, signIn, signOut, refreshRestaurant }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuthContext() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuthContext must be used inside AuthProvider')
  return ctx
}
