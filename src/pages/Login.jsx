import { useState } from 'react'
import { useNavigate, Navigate, Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import GoldButton from '../components/GoldButton'
import { parseError } from '../lib/errors'

export default function Login() {
  const { user, restaurant, loading, signIn, refreshRestaurant } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (!loading && user && restaurant) return <Navigate to="/admin/dashboard" replace />

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    
    try {
      
      await signIn(email, password)
      await refreshRestaurant()
      navigate('/admin/dashboard')
    } catch (err) {
      setError(parseError(err))
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-obsidian flex items-center justify-center px-4">
      <div className="w-full max-w-sm animate-slide-up">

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
            Sign in
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs text-warm-white/40 font-sans tracking-widest uppercase mb-2">
                Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="admin@restaurant.com"
                className="w-full bg-surface-2 border border-gold/15 rounded px-4 py-3 text-sm text-warm-white font-sans placeholder-warm-white/20 focus:outline-none focus:border-gold/50 transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs text-warm-white/40 font-sans tracking-widest uppercase mb-2">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-surface-2 border border-gold/15 rounded px-4 py-3 text-sm text-warm-white font-sans placeholder-warm-white/20 focus:outline-none focus:border-gold/50 transition-colors"
              />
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
              Sign in
            </GoldButton>
          </form>
        </div>

        <p className="text-center mt-6 text-xs text-warm-white/30 font-sans">
          Don&apos;t have an account?{' '}
          <Link to="/register" className="text-gold/70 hover:text-gold transition-colors">
            Register
          </Link>
        </p>
      </div>
    </div>
  )
}
