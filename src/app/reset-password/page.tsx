'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'

export default function ResetPasswordPage() {
  const router = useRouter()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)
  const [ready, setReady] = useState(false)

useEffect(() => {
  const params = new URLSearchParams(window.location.search)
  const error = params.get('error')
  if (error) {
    setError('Your reset link has expired. Please request a new one.')
    return
  }
  const supabase = createClient()
  supabase.auth.getSession().then(({ data }) => {
    if (data.session) setReady(true)
  })
  const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
    if (event === 'PASSWORD_RECOVERY' || event === 'SIGNED_IN') {
      setReady(true)
    }
  })
  return () => subscription.unsubscribe()
}, [])


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (password !== confirm) { setError('Passwords do not match'); return }
    if (password.length < 8) { setError('Password must be at least 8 characters'); return }
    setLoading(true)
    setError('')
    const supabase = createClient()
    const { error } = await supabase.auth.updateUser({ password })
    if (error) { setError(error.message); setLoading(false); return }
    setDone(true)
    setTimeout(() => router.push('/dashboard'), 2000)
  }

  if (done) {
    return (
      <main className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="bg-white rounded-2xl p-8 max-w-md w-full shadow-sm text-center">
          <div className="text-4xl mb-4">✓</div>
          <h2 className="text-xl font-bold text-gray-800 mb-2">Password updated!</h2>
          <p className="text-gray-500">Redirecting to your dashboard...</p>
        </div>
      </main>
    )
  }

if (!ready) {
  return (
    <main className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="bg-white rounded-2xl p-8 max-w-md w-full shadow-sm text-center">
        <div className="text-3xl mb-4">⏳</div>
        <p className="text-gray-600">Verifying your reset link...</p>
        {error && (
          <p className="text-red-500 text-sm mt-3">{error}</p>
        )}
        <p className="text-xs text-gray-400 mt-2">
          If nothing happens,{' '}
          <Link href="/forgot-password" className="text-teal-600 hover:underline">
            request a new link
          </Link>
        </p>
      </div>
    </main>
  )
}

  return (
    <main className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="bg-white rounded-2xl p-8 max-w-md w-full shadow-sm">
        <div className="text-center mb-6">
          <Link href="/" className="text-2xl font-bold text-teal-700">TherapyConnect</Link>
        </div>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Set new password</h2>
        <p className="text-gray-500 mb-6">Choose a strong password for your account.</p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">New password</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)}
              required minLength={8} placeholder="At least 8 characters"
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Confirm password</label>
            <input type="password" value={confirm} onChange={e => setConfirm(e.target.value)}
              required placeholder="Repeat password"
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
          </div>
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <button type="submit" disabled={loading || !password || !confirm}
            className="w-full bg-teal-600 text-white py-2.5 rounded-lg font-medium hover:bg-teal-700 transition disabled:opacity-50">
            {loading ? 'Updating...' : 'Update password'}
          </button>
        </form>
      </div>
    </main>
  )
}