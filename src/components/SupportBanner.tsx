'use client'
import { useState } from 'react'
import { loadStripe } from '@stripe/stripe-js'

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!)

const AMOUNTS = [5, 10, 25, 50]

export default function SupportBanner() {
  const [selected, setSelected] = useState<number | null>(null)
  const [custom, setCustom] = useState('')
  const [loading, setLoading] = useState(false)
  const [dismissed, setDismissed] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [thankYou, setThankYou] = useState(false)

  if (dismissed) return null

  if (thankYou) {
    return (
      <div className="mt-8 bg-teal-50 border border-teal-200 rounded-xl p-5 text-center">
        <p className="text-2xl mb-2">💚</p>
        <p className="font-semibold text-teal-800">Thank you so much!</p>
        <p className="text-sm text-teal-600 mt-1">
          Your contribution helps keep TherapyConnect free and running.
        </p>
      </div>
    )
  }

  const handleContribute = async () => {
    const amount = selected || parseInt(custom)
    if (!amount || amount < 1) return
    setLoading(true)

    const res = await fetch('/api/stripe/contribution', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount: amount * 100 }),
    })
    const data = await res.json()

    if (data.url) {
      window.location.href = data.url
    } else if (data.error) {
      alert(data.error)
    }
    setLoading(false)
  }

  return (
    <div className="mt-8 bg-gradient-to-br from-teal-50 to-blue-50 border border-teal-200 rounded-xl p-5">
      <div className="flex justify-between items-start mb-3">
        <div>
          <p className="font-semibold text-teal-800 mb-1">
            💚 Support TherapyConnect
          </p>
          <p className="text-sm text-teal-700">
            TherapyConnect is currently free for therapists. If it's been useful,
            a small voluntary contribution helps cover running costs and keeps
            it free for everyone.
          </p>
        </div>
        <button onClick={() => setDismissed(true)}
          className="text-teal-400 hover:text-teal-600 transition ml-4 text-lg leading-none">
          ×
        </button>
      </div>

      {!showForm ? (
        <button onClick={() => setShowForm(true)}
          className="text-sm bg-teal-600 text-white px-4 py-2 rounded-lg hover:bg-teal-700 transition font-medium">
          Make a voluntary contribution
        </button>
      ) : (
        <div>
          <p className="text-xs text-teal-600 mb-2">Choose an amount (£):</p>
          <div className="flex gap-2 flex-wrap mb-3">
            {AMOUNTS.map(a => (
              <button key={a} onClick={() => { setSelected(a); setCustom('') }}
                className={`px-4 py-2 rounded-lg text-sm font-medium border transition ${
                  selected === a
                    ? 'bg-teal-600 text-white border-teal-600'
                    : 'border-teal-300 text-teal-700 hover:bg-teal-50'
                }`}>
                £{a}
              </button>
            ))}
            <input
              type="number"
              value={custom}
              onChange={e => { setCustom(e.target.value); setSelected(null) }}
              placeholder="Other"
              min="1"
              className="w-20 border border-teal-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleContribute}
              disabled={loading || (!selected && !custom)}
              className="bg-teal-600 text-white px-5 py-2 rounded-lg text-sm font-medium hover:bg-teal-700 transition disabled:opacity-50">
              {loading ? 'Redirecting...' : `Contribute £${selected || custom || '...'}`}
            </button>
            <button onClick={() => setShowForm(false)}
              className="border border-gray-200 px-4 py-2 rounded-lg text-sm hover:bg-gray-50 transition text-gray-500">
              Maybe later
            </button>
          </div>
          <p className="text-xs text-teal-500 mt-2">
            Secure payment via Stripe · No subscription · One-time only
          </p>
        </div>
      )}
    </div>
  )
}