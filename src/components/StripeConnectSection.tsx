'use client'
import { useState, useEffect } from 'react'

const STRIPE_COUNTRIES = [
  'United Kingdom', 'United States', 'Canada', 'Australia',
  'New Zealand', 'Ireland', 'France', 'Germany', 'Spain',
  'Netherlands', 'Belgium', 'Austria', 'Switzerland', 'Italy',
  'Portugal', 'Sweden', 'Norway', 'Denmark', 'Finland',
  'Singapore', 'Hong Kong', 'Japan', 'Brazil', 'Mexico',
  'Poland', 'Czech Republic', 'Romania', 'Hungary', 'Slovakia',
  'Slovenia', 'Estonia', 'Latvia', 'Lithuania', 'Bulgaria',
  'Croatia', 'Cyprus', 'Greece', 'Malta', 'Luxembourg',
]

const RAZORPAY_COUNTRIES = ['India']

export default function StripeConnectSection({ therapistId }: { therapistId: string }) {
  const [status, setStatus] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [connecting, setConnecting] = useState(false)
  const [country, setCountry] = useState('')
  const [wiseEmail, setWiseEmail] = useState('')
  const [savingWise, setSavingWise] = useState(false)
  const [wiseSaved, setWiseSaved] = useState(false)
  const [razorpayStatus, setRazorpayStatus] = useState<any>(null)
  const [connectingRazorpay, setConnectingRazorpay] = useState(false)

  useEffect(() => {
    fetch('/api/stripe/connect/status')
      .then(r => r.json())
      .then(data => { setStatus(data); setLoading(false) })
  }, [])

  const handleStripeConnect = async () => {
    setConnecting(true)
    const res = await fetch('/api/stripe/connect/onboard', { method: 'POST' })
    const data = await res.json()
    if (data.url) window.location.href = data.url
    setConnecting(false)
  }

  const handleRazorpayConnect = async () => {
    setConnectingRazorpay(true)
    const res = await fetch('/api/razorpay/connect/onboard', { method: 'POST' })
    const data = await res.json()
    if (data.error) {
      alert(`Error: ${data.error}`)
    } else {
      setRazorpayStatus({ connected: true, accountId: data.accountId })
    }
    setConnectingRazorpay(false)
  }

  const handleSaveWise = async () => {
    if (!wiseEmail) return
    setSavingWise(true)
    await fetch('/api/therapist/payment-method', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ provider: 'wise', wiseEmail, country }),
    })
    setWiseSaved(true)
    setSavingWise(false)
  }

  const handleSaveCountry = async (selectedCountry: string) => {
    const provider = STRIPE_COUNTRIES.includes(selectedCountry)
      ? 'stripe'
      : RAZORPAY_COUNTRIES.includes(selectedCountry)
      ? 'razorpay'
      : 'wise'

    await fetch('/api/therapist/payment-method', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ provider, country: selectedCountry }),
    })
  }

  const isStripeCountry = STRIPE_COUNTRIES.includes(country)
  const isRazorpayCountry = RAZORPAY_COUNTRIES.includes(country)
  const isWiseCountry = country && !isStripeCountry && !isRazorpayCountry

  if (loading) return (
    <div className="bg-white rounded-xl p-5 shadow-sm mb-6 animate-pulse">
      <div className="h-4 bg-gray-200 rounded w-1/3 mb-2" />
      <div className="h-3 bg-gray-100 rounded w-2/3" />
    </div>
  )

  // Already fully set up via Stripe
  if (status?.connected && status?.onboarding_complete && status?.payouts_enabled) {
    return (
      <div className="bg-white rounded-xl p-5 shadow-sm mb-6">
        <h3 className="font-semibold text-gray-800 mb-1">Payments</h3>
        <div className="flex items-center gap-3 mt-3">
          <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
            <span className="text-green-600 text-sm">✓</span>
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium text-gray-700">Stripe connected</p>
            <p className="text-xs text-gray-400">Payments active — clients can book and pay</p>
          </div>
          <button onClick={handleStripeConnect}
            className="text-xs text-gray-400 hover:text-gray-600 border border-gray-200 px-3 py-1.5 rounded-lg transition">
            Manage in Stripe →
          </button>
        </div>
      </div>
    )
  }

  // Already set up via Razorpay
  if (razorpayStatus?.connected) {
    return (
      <div className="bg-white rounded-xl p-5 shadow-sm mb-6">
        <h3 className="font-semibold text-gray-800 mb-1">Payments</h3>
        <div className="flex items-center gap-3 mt-3">
          <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
            <span className="text-blue-600 text-sm">✓</span>
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium text-gray-700">Razorpay connected</p>
            <p className="text-xs text-gray-400">
              Account ID: {razorpayStatus.accountId?.slice(0, 16)}...
            </p>
          </div>
          <a href="https://dashboard.razorpay.com" target="_blank" rel="noopener noreferrer"
            className="text-xs text-gray-400 hover:text-gray-600 border border-gray-200 px-3 py-1.5 rounded-lg transition">
            Razorpay dashboard →
          </a>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-xl p-5 shadow-sm mb-6">
      <h3 className="font-semibold text-gray-800 mb-1">Set up payments</h3>
      <p className="text-sm text-gray-500 mb-4">
        Connect a payment account to receive payments from clients.
      </p>

      {/* Country selector */}
      <div className="mb-5">
        <label className="block text-xs font-medium text-gray-600 mb-1">
          Your country
        </label>
        <select
          value={country}
          onChange={e => {
            setCountry(e.target.value)
            if (e.target.value) handleSaveCountry(e.target.value)
          }}
          className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500">
          <option value="">Select your country...</option>
          <optgroup label="Stripe available">
            {STRIPE_COUNTRIES.map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </optgroup>
          <optgroup label="Razorpay (India)">
            <option value="India">India</option>
          </optgroup>
          <optgroup label="Wise (international transfer)">
            {[
              'Nigeria', 'Kenya', 'Ghana', 'South Africa', 'Pakistan',
              'Bangladesh', 'Sri Lanka', 'Philippines', 'Indonesia',
              'Vietnam', 'Thailand', 'Other',
            ].map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </optgroup>
        </select>
      </div>

      {/* Stripe flow */}
      {isStripeCountry && (
        <div>
          <div className="bg-teal-50 border border-teal-200 rounded-xl p-4 mb-4">
            <p className="text-sm font-semibold text-teal-800 mb-2">
              ✓ Stripe is available in {country}
            </p>
            <p className="text-xs text-teal-700 mb-3">
              Takes 10–15 minutes. Funds land directly in your bank account.
              You manage your own disputes through your Stripe dashboard.
            </p>
            <div className="grid grid-cols-2 gap-2 text-xs text-teal-600">
              {[
                '✓ Instant bank payouts',
                '✓ Card, Apple Pay, Google Pay',
                '✓ Your own Stripe dashboard',
                '✓ You handle chargebacks directly',
              ].map(f => <span key={f}>{f}</span>)}
            </div>
          </div>

          <div className="bg-gray-50 rounded-lg p-3 mb-4">
            <p className="text-xs font-medium text-gray-600 mb-2">You will need:</p>
            <ul className="text-xs text-gray-500 space-y-1">
              <li>• Bank account (sort code + account number)</li>
              <li>• Date of birth</li>
              <li>• Home address</li>
              <li>• Mobile number for 2FA</li>
              <li>• National Insurance number (last 4 digits, UK only)</li>
            </ul>
          </div>

          {status?.connected && !status?.onboarding_complete ? (
            <div>
              <div className="bg-orange-50 border border-orange-200 rounded-lg p-3 mb-3 text-xs text-orange-700">
                ⚠ Your Stripe setup is incomplete — finish to start receiving payments.
              </div>
              <button onClick={handleStripeConnect} disabled={connecting}
                className="w-full bg-orange-500 text-white py-3 rounded-lg text-sm font-medium hover:bg-orange-600 transition disabled:opacity-50">
                {connecting ? 'Redirecting...' : 'Complete Stripe setup →'}
              </button>
            </div>
          ) : (
            <button onClick={handleStripeConnect} disabled={connecting}
              className="w-full bg-indigo-600 text-white py-3 rounded-lg text-sm font-medium hover:bg-indigo-700 transition disabled:opacity-50">
              {connecting ? 'Redirecting to Stripe...' : 'Connect Stripe account →'}
            </button>
          )}
        </div>
      )}

      {/* Razorpay flow */}
      {isRazorpayCountry && (
        <div>
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-4">
            <p className="text-sm font-semibold text-blue-800 mb-2">
              Razorpay for India
            </p>
            <p className="text-xs text-blue-700 mb-3">
              Supports UPI, cards, net banking, and wallets.
              Clients pay in INR. Funds transferred directly to your Indian bank account.
              You manage chargebacks through your Razorpay dashboard.
            </p>
            <div className="grid grid-cols-2 gap-2 text-xs text-blue-600">
              {[
                '✓ UPI, cards, net banking',
                '✓ Indian bank account',
                '✓ Your Razorpay dashboard',
                '✓ You handle disputes',
              ].map(f => <span key={f}>{f}</span>)}
            </div>
          </div>

          <div className="bg-gray-50 rounded-lg p-3 mb-4">
            <p className="text-xs font-medium text-gray-600 mb-2">What happens:</p>
            <ul className="text-xs text-gray-500 space-y-1">
              <li>1. We create your Razorpay linked account</li>
              <li>2. You verify your KYC details in Razorpay (PAN, bank account)</li>
              <li>3. Clients pay via Razorpay checkout</li>
              <li>4. Funds transferred to your account after platform fee</li>
            </ul>
          </div>

          <button onClick={handleRazorpayConnect} disabled={connectingRazorpay}
            className="w-full bg-blue-600 text-white py-3 rounded-lg text-sm font-medium hover:bg-blue-700 transition disabled:opacity-50">
            {connectingRazorpay ? 'Setting up...' : 'Connect Razorpay account →'}
          </button>

          <p className="text-xs text-gray-400 text-center mt-2">
            You will need to complete KYC in your Razorpay dashboard after setup
          </p>
        </div>
      )}

      {/* Wise flow */}
      {isWiseCountry && (
        <div>
          <div className="bg-green-50 border border-green-200 rounded-xl p-4 mb-4">
            <p className="text-sm font-semibold text-green-800 mb-2">
              International payout via Wise
            </p>
            <p className="text-xs text-green-700 mb-3">
              Stripe and Razorpay are not available in {country}.
              We use Wise to send weekly payouts in your local currency.
            </p>
            <div className="grid grid-cols-2 gap-2 text-xs text-green-600">
              {[
                '✓ 160+ countries supported',
                '✓ Local currency payouts',
                '✓ Weekly transfers',
                '✓ Low conversion fees',
              ].map(f => <span key={f}>{f}</span>)}
            </div>
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mb-4 text-xs text-amber-700">
            <p className="font-medium mb-1">Create a free Wise account first</p>
            <p>Go to{' '}
              <a href="https://wise.com" target="_blank" rel="noopener noreferrer"
                className="underline font-medium">wise.com</a>
              {' '}→ sign up → add your bank account.
              Takes 5 minutes. Then enter your Wise email below.
            </p>
          </div>

          {wiseSaved ? (
            <div className="flex items-center gap-3 bg-green-50 rounded-lg p-3">
              <span className="text-green-600">✓</span>
              <div>
                <p className="text-sm font-medium text-gray-700">Wise details saved</p>
                <p className="text-xs text-gray-400">
                  You will receive weekly payouts to {wiseEmail}
                </p>
              </div>
            </div>
          ) : (
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Your Wise account email
              </label>
              <div className="flex gap-2">
                <input
                  type="email"
                  value={wiseEmail}
                  onChange={e => setWiseEmail(e.target.value)}
                  placeholder="email@wise.com"
                  className="flex-1 border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
                <button
                  onClick={handleSaveWise}
                  disabled={savingWise || !wiseEmail}
                  className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-green-700 transition disabled:opacity-50">
                  {savingWise ? 'Saving...' : 'Save'}
                </button>
              </div>
              <p className="text-xs text-gray-400 mt-1">
                Note: Dispute resolution for Wise payouts is handled between you and your client directly.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}