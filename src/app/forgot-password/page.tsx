'use client'
import { useState } from 'react'
import Link from 'next/link'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      // Dynamically import to avoid SSR issues
      const { createClient } = await import('@/lib/supabase/client')
      const supabase = createClient()

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
    })

      if (error) {
        if (error.message.includes('API key') || error.message.includes('apikey')) {
          setError('Configuration error. Please contact support.')
        } else {
          setError(error.message)
        }
        setLoading(false)
        return
      }
      setSent(true)
    } catch (err) {
      setError('Something went wrong. Please try again.')
    }
    setLoading(false)
  }

  if (sent) {
    return (
      <main className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="bg-white rounded-2xl p-8 max-w-md w-full shadow-sm text-center">
          <div className="text-4xl mb-4">📧</div>
          <h2 className="text-xl font-bold text-gray-800 mb-2">Check your email</h2>
          <p className="text-gray-500 mb-2">
            If an account exists for <strong>{email}</strong>, we sent a password reset link.
          </p>
          <p className="text-xs text-gray-400 mb-6">
            Check your spam folder if you don't see it within a few minutes.
          </p>
          <Link href="/login"
            className="text-teal-600 hover:underline text-sm font-medium">
            Back to login
          </Link>
        </div>
      </main>
    )
  }
console.log('Supabase URL:', process.env.NEXT_PUBLIC_SUPABASE_URL)
  return (
    <main className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="bg-white rounded-2xl p-8 max-w-md w-full shadow-sm">
        <div className="text-center mb-8">
          <Link href="/" className="text-2xl font-bold text-teal-700">TherapyConnect</Link>
        </div>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Forgot password?</h2>
        <p className="text-gray-500 mb-6">
          Enter your email and we'll send you a reset link.
        </p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              placeholder="your@email.com"
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3">
              <p className="text-red-600 text-sm">{error}</p>
            </div>
          )}
          <button
            type="submit"
            disabled={loading || !email}
            className="w-full bg-teal-600 text-white py-2.5 rounded-lg font-medium hover:bg-teal-700 transition disabled:opacity-50">
            {loading ? 'Sending...' : 'Send reset link'}
          </button>
        </form>
        <p className="text-center text-sm text-gray-500 mt-4">
          <Link href="/login" className="text-teal-600 hover:underline">
            Back to login
          </Link>
        </p>
      </div>
    </main>
  )
}