'use client'
import { useState, useEffect } from 'react'
import { loadStripe } from '@stripe/stripe-js'
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js'

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!)

function CheckoutForm({
  sessionId,
  sessionAmount,
  platformFee,
  therapistName,
  onSuccess,
}: {
  sessionId: string
  sessionAmount: number
  platformFee: number
  therapistName: string
  onSuccess: () => void
}) {
  const stripe = useStripe()
  const elements = useElements()
  const [processing, setProcessing] = useState(false)
  const [error, setError] = useState('')
  const [clientSecret, setClientSecret] = useState('')

  useEffect(() => {
    fetch('/api/stripe/payment/create', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId }),
    })
      .then(r => r.json())
      .then(data => setClientSecret(data.clientSecret))
  }, [sessionId])

  const handlePay = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!stripe || !elements || !clientSecret) return
    setProcessing(true)
    setError('')

    const result = await stripe.confirmCardPayment(clientSecret, {
      payment_method: { card: elements.getElement(CardElement)! },
    })

    if (result.error) {
      setError(result.error.message || 'Payment failed')
      setProcessing(false)
    } else if (result.paymentIntent?.status === 'succeeded') {
      onSuccess()
    }
  }

  const stripeFeeEstimate = Math.round(sessionAmount * 0.029 + 30)
  const therapistNet = sessionAmount - platformFee - stripeFeeEstimate

  return (
    <form onSubmit={handlePay} className="space-y-5">
      <div className="bg-teal-50 rounded-xl p-4 text-sm">
        <h3 className="font-semibold text-teal-800 mb-3">Payment breakdown</h3>
        <div className="space-y-1.5">
          <div className="flex justify-between text-gray-700">
            <span>Session with {therapistName}</span>
            <span>£{(sessionAmount / 100).toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-gray-500 text-xs">
            <span>Platform fee</span>
            <span>£{(platformFee / 100).toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-gray-500 text-xs">
            <span>Card processing fee (~est.)</span>
            <span>£{(stripeFeeEstimate / 100).toFixed(2)}</span>
          </div>
          <div className="border-t border-teal-200 pt-1.5 flex justify-between font-semibold text-teal-800">
            <span>You pay</span>
            <span>£{(sessionAmount / 100).toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-xs text-gray-400">
            <span>Therapist receives</span>
            <span>£{(therapistNet / 100).toFixed(2)}</span>
          </div>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Card details</label>
        <div className="border border-gray-200 rounded-lg px-4 py-3">
          <CardElement options={{
            style: {
              base: { fontSize: '14px', color: '#374151', '::placeholder': { color: '#9ca3af' } },
            },
          }} />
        </div>
      </div>

      {error && <p className="text-red-500 text-sm">{error}</p>}

      <button type="submit" disabled={processing || !clientSecret}
        className="w-full bg-teal-600 text-white py-3 rounded-lg font-medium hover:bg-teal-700 transition disabled:opacity-50">
        {processing ? 'Processing...' : `Pay £${(sessionAmount / 100).toFixed(2)}`}
      </button>

      <p className="text-xs text-gray-400 text-center">
        Secured by Stripe · Your card details are never stored on our servers
      </p>
    </form>
  )
}

export default function PaymentForm({
  sessionId,
  sessionAmount,
  platformFee,
  therapistName,
  onSuccess,
}: {
  sessionId: string
  sessionAmount: number
  platformFee: number
  therapistName: string
  onSuccess: () => void
}) {
  return (
    <Elements stripe={stripePromise}>
      <CheckoutForm
        sessionId={sessionId}
        sessionAmount={sessionAmount}
        platformFee={platformFee}
        therapistName={therapistName}
        onSuccess={onSuccess}
      />
    </Elements>
  )
}