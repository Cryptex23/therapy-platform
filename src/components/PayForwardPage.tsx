'use client'
import { useState } from 'react'
import Link from 'next/link'
import NavBar from '@/components/NavBar'

const AMOUNTS = [10, 25, 50, 100]

export default function PayForwardPage({
  profile,
  totalFundPence,
  contributions,
  user,
}: any) {
  const [selected, setSelected] = useState<number | null>(25)
  const [custom, setCustom] = useState('')
  const [message, setMessage] = useState('')
  const [isAnonymous, setIsAnonymous] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const totalGBP = (totalFundPence / 100).toFixed(0)

  const handleContribute = async () => {
    const amount = selected || parseInt(custom)
    if (!amount || amount < 1) { setError('Please select or enter an amount'); return }
    setLoading(true)
    setError('')

    const res = await fetch('/api/stripe/pay-forward', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount: amount * 100, message, isAnonymous }),
    })
    const data = await res.json()
    if (data.url) {
      window.location.href = data.url
    } else {
      setError(data.error || 'Something went wrong')
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-teal-50 to-green-50">
      {profile ? (
        <NavBar role={profile.role} fullName={profile.full_name || ''} avatarUrl={profile.avatar_url} />
      ) : (
        <nav className="bg-white shadow-sm px-8 py-4 flex justify-between items-center">
          <Link href="/" className="text-xl font-semibold text-teal-700">TherapyConnect</Link>
          <Link href="/login" className="text-sm text-teal-600 hover:underline">Log in</Link>
        </nav>
      )}

      <div className="max-w-3xl mx-auto px-8 py-12">

        {/* Hero */}
        <div className="text-center mb-10">
          <div className="text-5xl mb-4">💚</div>
          <h1 className="text-3xl font-bold text-gray-800 mb-3">Pay it forward</h1>
          <p className="text-gray-600 text-lg max-w-xl mx-auto">
            Mental health support should be accessible to everyone, regardless of financial situation.
            Your contribution helps fund therapy sessions for those who cannot afford it.
          </p>
        </div>

        {/* Fund total */}
        <div className="bg-white rounded-2xl p-6 shadow-sm text-center mb-8">
          <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-1">
            Total in the fund
          </p>
          <p className="text-5xl font-bold text-teal-600">£{totalGBP}</p>
          <p className="text-sm text-gray-500 mt-1">
            from {contributions.length}+ generous contributors
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">

          {/* Contribute form */}
          <div className="bg-white rounded-2xl p-6 shadow-sm">
            <h2 className="font-bold text-gray-800 text-lg mb-4">Make a contribution</h2>

            <div className="grid grid-cols-2 gap-2 mb-4">
              {AMOUNTS.map(a => (
                <button key={a} onClick={() => { setSelected(a); setCustom('') }}
                  className={`py-3 rounded-xl text-sm font-medium border transition ${
                    selected === a
                      ? 'bg-teal-600 text-white border-teal-600'
                      : 'border-gray-200 text-gray-700 hover:border-teal-300'
                  }`}>
                  £{a}
                </button>
              ))}
            </div>

            <div className="mb-4">
              <label className="block text-xs font-medium text-gray-500 mb-1">
                Or enter your own amount (£)
              </label>
              <input
                type="number"
                value={custom}
                onChange={e => { setCustom(e.target.value); setSelected(null) }}
                placeholder="e.g. 75"
                min="1"
                className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>

            <div className="mb-4">
              <label className="block text-xs font-medium text-gray-500 mb-1">
                Message (optional — shown publicly)
              </label>
              <textarea
                value={message}
                onChange={e => setMessage(e.target.value)}
                rows={2}
                placeholder="e.g. In memory of someone who helped me..."
                className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>

            <label className="flex items-center gap-2 cursor-pointer mb-4">
              <input type="checkbox" checked={isAnonymous}
                onChange={e => setIsAnonymous(e.target.checked)}
                className="w-4 h-4 text-teal-600 rounded" />
              <span className="text-sm text-gray-600">Contribute anonymously</span>
            </label>

            {!user && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4 text-xs text-blue-700">
                You don't need an account to contribute.
              </div>
            )}

            {error && <p className="text-red-500 text-sm mb-3">{error}</p>}

            <button
              onClick={handleContribute}
              disabled={loading || (!selected && !custom)}
              className="w-full bg-teal-600 text-white py-3 rounded-xl font-medium hover:bg-teal-700 transition disabled:opacity-50">
              {loading ? 'Redirecting...' : `Contribute £${selected || custom || '...'}`}
            </button>

            <p className="text-xs text-gray-400 text-center mt-2">
              Secure payment via Stripe · Non-refundable
            </p>
          </div>

          {/* How it works */}
          <div className="space-y-4">
            <div className="bg-white rounded-2xl p-5 shadow-sm">
              <h2 className="font-bold text-gray-800 mb-3">How it works</h2>
              <div className="space-y-3">
                {[
                  { icon: '💳', title: 'You contribute', desc: 'Any amount goes directly into the community fund' },
                  { icon: '🔍', title: 'We identify need', desc: 'Clients who apply for support are reviewed by our team' },
                  { icon: '🎁', title: 'Sessions funded', desc: 'Grants cover partial or full session costs for eligible clients' },
                  { icon: '📊', title: 'Full transparency', desc: 'Fund total and usage is shown publicly on this page' },
                ].map(item => (
                  <div key={item.title} className="flex gap-3">
                    <span className="text-xl shrink-0">{item.icon}</span>
                    <div>
                      <p className="text-sm font-medium text-gray-700">{item.title}</p>
                      <p className="text-xs text-gray-500">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-teal-50 border border-teal-200 rounded-2xl p-5">
              <p className="text-sm font-medium text-teal-800 mb-1">Apply for support</p>
              <p className="text-xs text-teal-700 mb-3">
                If you are a client who cannot afford therapy,
                you can apply for a pay-forward grant to subsidise your sessions.
              </p>
              <Link href="/pay-forward/apply"
                className="text-sm text-teal-700 font-medium hover:underline">
                Apply for a grant →
              </Link>
            </div>
          </div>
        </div>

        {/* Recent contributions */}
        {contributions.length > 0 && (
          <div className="bg-white rounded-2xl p-6 shadow-sm">
            <h2 className="font-bold text-gray-800 mb-4">Recent contributions</h2>
            <div className="space-y-3">
              {contributions.map((c: any, i: number) => (
                <div key={i} className="flex items-center gap-3 py-2 border-b border-gray-50 last:border-0">
                  <div className="w-8 h-8 bg-teal-100 rounded-full flex items-center justify-center shrink-0">
                    <span className="text-teal-600 text-sm">💚</span>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-700">
                      {c.is_anonymous ? 'Anonymous' : (c.donor?.full_name || 'Someone')}
                    </p>
                    {c.message && (
                      <p className="text-xs text-gray-500 italic">"{c.message}"</p>
                    )}
                  </div>
                  <span className="text-sm font-semibold text-teal-600">
                    £{(c.amount_pence / 100).toFixed(0)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  )
}
