'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { loadStripe } from '@stripe/stripe-js'
import {
  Elements,
  CardElement,
  useStripe,
  useElements,
} from '@stripe/react-stripe-js'
import NavBar from '@/components/NavBar'

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!)

function CheckoutForm({
  course,
  profile,
  onSuccess,
}: {
  course: any
  profile: any
  onSuccess: () => void
}) {
  const stripe = useStripe()
  const elements = useElements()
  const [clientSecret, setClientSecret] = useState('')
  const [processing, setProcessing] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    fetch('/api/stripe/cpd-payment', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ courseId: course.id }),
    })
      .then(r => r.json())
      .then(data => {
        if (data.clientSecret) setClientSecret(data.clientSecret)
        if (data.error) setError(data.error)
      })
  }, [course.id])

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

  return (
    <form onSubmit={handlePay} className="space-y-5">
      <div className="bg-teal-50 rounded-xl p-4 text-sm">
        <div className="flex justify-between items-center">
          <div>
            <p className="font-semibold text-teal-800">{course.title}</p>
            <p className="text-teal-600 text-xs mt-0.5">
              {course.cpd_hours}h CPD · Lifetime access · Certificate included
            </p>
          </div>
          <p className="text-2xl font-bold text-teal-800">£{course.price_gbp}</p>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Card details
        </label>
        <div className="border border-gray-200 rounded-lg px-4 py-3">
          <CardElement options={{
            style: {
              base: {
                fontSize: '14px',
                color: '#374151',
                '::placeholder': { color: '#9ca3af' },
              },
            },
          }} />
        </div>
      </div>

      {error && <p className="text-red-500 text-sm">{error}</p>}

      <button
        type="submit"
        disabled={processing || !clientSecret}
        className="w-full bg-teal-600 text-white py-3 rounded-lg font-medium hover:bg-teal-700 transition disabled:opacity-50">
        {processing ? 'Processing...' : `Pay £${course.price_gbp} and enroll`}
      </button>

      <p className="text-xs text-gray-400 text-center">
        Secured by Stripe · One-time payment · Instant access
      </p>
    </form>
  )
}

export default function CPDCheckout({
  course,
  profile,
}: {
  course: any
  profile: any
}) {
  const router = useRouter()
  const [paid, setPaid] = useState(false)

  const handleSuccess = async () => {
    // Enrollment is created by webhook — redirect to course
    setPaid(true)
    setTimeout(() => router.push(`/cpd/${course.id}`), 2000)
  }

  if (paid) {
    return (
      <main className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="bg-white rounded-2xl p-10 max-w-md w-full text-center shadow-sm">
          <div className="text-5xl mb-4">🎉</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">
            You're enrolled!
          </h2>
          <p className="text-gray-500 mb-2">
            Welcome to <strong>{course.title}</strong>
          </p>
          <p className="text-sm text-gray-400">
            Redirecting you to the course...
          </p>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <NavBar
        role="therapist"
        fullName={profile.full_name || profile.email}
        avatarUrl={profile.avatar_url}
      />
      <div className="max-w-md mx-auto px-8 py-10">
        <Link href={`/cpd/${course.id}`}
          className="text-sm text-gray-500 hover:text-teal-600 mb-6 block">
          ← Back to course
        </Link>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">
          Complete enrollment
        </h2>
        <p className="text-gray-500 mb-6">
          You're one step away from accessing this CPD course.
        </p>
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <Elements stripe={stripePromise}>
            <CheckoutForm
              course={course}
              profile={profile}
              onSuccess={handleSuccess}
            />
          </Elements>
        </div>
      </div>
    </main>
  )
}