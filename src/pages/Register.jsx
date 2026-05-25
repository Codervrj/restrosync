import { useState } from 'react'
import { useNavigate, Navigate, Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import GoldButton from '../components/GoldButton'
import { signUp } from '../lib/auth'
import { createRestaurant } from '../lib/restaurantQueries'
import { parseError } from '../lib/errors'

const CUISINE_TYPES = [
  'Fine Dining',
  'Contemporary',
  'Mediterranean',
  'Italian',
  'Japanese',
  'Indian',
  'French',
  'Steakhouse',
  'Seafood',
  'Other',
]

export default function Register() {
  const { user, restaurant, loading, refreshRestaurant } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    restaurantName: '',
    location: '',
    phone: '',
    cuisineType: '',
    totalTables: '',
  })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (!loading && user && restaurant) return <Navigate to="/admin/dashboard" replace />

  function set(field) {
    return e => setForm(prev => ({ ...prev, [field]: e.target.value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(form.email.trim())) {
      setError('Please enter a valid email address.')
      return
    }

    // Allow digits, +, -, spaces, parentheses; require at least 7 digits
    const phoneDigits = form.phone.replace(/[\s\-\+\(\)]/g, '')
    if (!/^\d{7,15}$/.test(phoneDigits)) {
      setError('Please enter a valid phone number (7–15 digits, may include +, -, spaces).')
      return
    }

    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.')
      return
    }
    if (Number(form.totalTables) < 1) {
      setError('Total tables must be at least 1.')
      return
    }

    setSubmitting(true)
    try {
      const { user: newUser, session } = await signUp(form.email, form.password)

      if (!session) {
        setError('Please confirm your email before continuing, then sign in.')
        setSubmitting(false)
        return
      }

      await createRestaurant({
        owner_id: newUser.id,
        name: form.restaurantName,
        location: form.location,
        phone: form.phone,
        email: form.email,
        cuisine_type: form.cuisineType,
        total_tables: Number(form.totalTables),
      })
      // Pull the new restaurant into context before navigating so AuthGuard passes
      await refreshRestaurant()
      navigate('/admin/dashboard')
    } catch (err) {
      setError(parseError(err))
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-obsidian flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg animate-slide-up">

        {/* Logo */}
        <div className="text-center mb-10">
          <h1 className="font-serif text-4xl font-light text-warm-white tracking-widest uppercase">
            Restro<span className="text-gold">Sync</span>
          </h1>
          <p className="mt-2 text-xs text-warm-white/30 font-sans tracking-[0.2em] uppercase">
            Management Portal
          </p>
        </div>

        {/* Card */}
        <div className="glass-card p-8">
          <h2 className="font-serif text-xl font-light text-warm-white mb-6 tracking-wide">
            Create your account
          </h2>

          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Account section */}
            <p className="text-xs text-warm-white/30 font-sans tracking-[0.2em] uppercase border-b border-gold/10 pb-2">
              Account
            </p>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs text-warm-white/40 font-sans tracking-widest uppercase mb-2">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={form.fullName}
                  onChange={set('fullName')}
                  placeholder="Jane Smith"
                  className="w-full bg-surface-2 border border-gold/15 rounded px-4 py-3 text-sm text-warm-white font-sans placeholder-warm-white/20 focus:outline-none focus:border-gold/50 transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs text-warm-white/40 font-sans tracking-widest uppercase mb-2">
                  Email
                </label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={set('email')}
                  placeholder="you@restaurant.com"
                  className="w-full bg-surface-2 border border-gold/15 rounded px-4 py-3 text-sm text-warm-white font-sans placeholder-warm-white/20 focus:outline-none focus:border-gold/50 transition-colors"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs text-warm-white/40 font-sans tracking-widest uppercase mb-2">
                  Password
                </label>
                <input
                  type="password"
                  required
                  value={form.password}
                  onChange={set('password')}
                  placeholder="••••••••"
                  className="w-full bg-surface-2 border border-gold/15 rounded px-4 py-3 text-sm text-warm-white font-sans placeholder-warm-white/20 focus:outline-none focus:border-gold/50 transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs text-warm-white/40 font-sans tracking-widest uppercase mb-2">
                  Confirm Password
                </label>
                <input
                  type="password"
                  required
                  value={form.confirmPassword}
                  onChange={set('confirmPassword')}
                  placeholder="••••••••"
                  className="w-full bg-surface-2 border border-gold/15 rounded px-4 py-3 text-sm text-warm-white font-sans placeholder-warm-white/20 focus:outline-none focus:border-gold/50 transition-colors"
                />
              </div>
            </div>

            {/* Restaurant section */}
            <p className="text-xs text-warm-white/30 font-sans tracking-[0.2em] uppercase border-b border-gold/10 pb-2 pt-2">
              Restaurant
            </p>

            <div>
              <label className="block text-xs text-warm-white/40 font-sans tracking-widest uppercase mb-2">
                Restaurant Name
              </label>
              <input
                type="text"
                required
                value={form.restaurantName}
                onChange={set('restaurantName')}
                placeholder="The Grand Table"
                className="w-full bg-surface-2 border border-gold/15 rounded px-4 py-3 text-sm text-warm-white font-sans placeholder-warm-white/20 focus:outline-none focus:border-gold/50 transition-colors"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs text-warm-white/40 font-sans tracking-widest uppercase mb-2">
                  Location
                </label>
                <input
                  type="text"
                  required
                  value={form.location}
                  onChange={set('location')}
                  placeholder="Mumbai, India"
                  className="w-full bg-surface-2 border border-gold/15 rounded px-4 py-3 text-sm text-warm-white font-sans placeholder-warm-white/20 focus:outline-none focus:border-gold/50 transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs text-warm-white/40 font-sans tracking-widest uppercase mb-2">
                  Phone
                </label>
                <input
                  type="tel"
                  required
                  value={form.phone}
                  onChange={set('phone')}
                  placeholder="+91 98000 00000"
                  className="w-full bg-surface-2 border border-gold/15 rounded px-4 py-3 text-sm text-warm-white font-sans placeholder-warm-white/20 focus:outline-none focus:border-gold/50 transition-colors"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs text-warm-white/40 font-sans tracking-widest uppercase mb-2">
                  Cuisine Type
                </label>
                <select
                  required
                  value={form.cuisineType}
                  onChange={set('cuisineType')}
                  className="w-full bg-surface-2 border border-gold/15 rounded px-4 py-3 text-sm text-warm-white font-sans focus:outline-none focus:border-gold/50 transition-colors appearance-none"
                >
                  <option value="" disabled className="bg-surface-2">Select cuisine</option>
                  {CUISINE_TYPES.map(c => (
                    <option key={c} value={c} className="bg-surface-2">{c}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs text-warm-white/40 font-sans tracking-widest uppercase mb-2">
                  Total Tables
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  value={form.totalTables}
                  onChange={set('totalTables')}
                  placeholder="12"
                  className="w-full bg-surface-2 border border-gold/15 rounded px-4 py-3 text-sm text-warm-white font-sans placeholder-warm-white/20 focus:outline-none focus:border-gold/50 transition-colors"
                />
              </div>
            </div>

            {error && (
              <p className="text-xs text-rose font-sans py-2 px-3 bg-rose/10 border border-rose/20 rounded">
                {error}
              </p>
            )}

            <GoldButton
              type="submit"
              size="lg"
              loading={submitting}
              className="w-full mt-2"
            >
              Create Account
            </GoldButton>
          </form>
        </div>

        <p className="text-center mt-6 text-xs text-warm-white/30 font-sans">
          Already have an account?{' '}
          <Link to="/login" className="text-gold/70 hover:text-gold transition-colors">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
