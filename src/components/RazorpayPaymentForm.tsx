'use client'
import { useState, useEffect } from 'react'

declare global {
  interface Window {
    Razorpay: any
  }
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise(resolve => {
    if (document.getElementById('razorpay-script')) {
      resolve(true)
      return
    }
    const script = document.createElement('script')
    script.id = 'razorpay-script'
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.onload = () => resolve(true)
    script.onerror = () => resolve(false)
    document.body.appendChild(script)
  })
}

export default function RazorpayPaymentForm({
  sessionId,
  clientName,
  clientEmail,
  therapistName,
  onSuccess,
}: {
  sessionId: string
  clientName: string
  clientEmail: string
  therapistName: string
  onSuccess: () => void
}) {
  const [loading, setLoading] = useState(false)
  const [orderData, setOrderData] = useState<any>(null)
  const [error, setError] = useState('')
  const [fetching, setFetching] = useState(true)

  useEffect(() => {
    fetch('/api/razorpay/payment/create', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId }),
    })
      .then(r => r.json())
      .then(data => {
        if (data.error) {
          setError(data.error)
        } else {
          setOrderData(data)
        }
        setFetching(false)
      })
  }, [sessionId])

  const handlePay = async () => {
    if (!orderData) return
    setLoading(true)
    setError('')

    const loaded = await loadRazorpayScript()
    if (!loaded) {
      setError('Failed to load Razorpay. Please check your connection.')
      setLoading(false)
      return
    }

    const options = {
      key: orderData.keyId,
      amount: orderData.amount,
      currency: orderData.currency,
      name: 'TherapyConnect',
      description: `Therapy session with ${therapistName}`,
      order_id: orderData.orderId,
      prefill: {
        name: clientName,
        email: clientEmail,
      },
      theme: {
        color: '#0d9488',
      },
      handler: async (response: any) => {
        // Verify payment on server
        const verifyRes = await fetch('/api/razorpay/payment/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
            sessionId,
          }),
        })
        const verifyData = await verifyRes.json()
        if (verifyData.ok) {
          onSuccess()
        } else {
          setError('Payment verification failed. Please contact support.')
        }
        setLoading(false)
      },
      modal: {
        ondismiss: () => {
          setLoading(false)
        },
      },
    }

    const rzp = new window.Razorpay(options)
    rzp.on('payment.failed', (response: any) => {
      setError(`Payment failed: ${response.error.description}`)
      setLoading(false)
    })
    rzp.open()
  }

  if (fetching) {
    return (
      <div className="animate-pulse space-y-3">
        <div className="h-4 bg-gray-200 rounded w-3/4" />
        <div className="h-4 bg-gray-200 rounded w-1/2" />
        <div className="h-10 bg-gray-200 rounded" />
      </div>
    )
  }

  if (error && !orderData) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-xl p-4">
        <p className="text-red-600 text-sm">{error}</p>
      </div>
    )
  }

  const platformFeeRupees = orderData ? (orderData.platformFee / 100).toFixed(2) : '0'
  const totalRupees = orderData ? (orderData.amount / 100).toFixed(2) : '0'
  const therapistReceives = orderData
    ? ((orderData.amount - orderData.platformFee) / 100).toFixed(2)
    : '0'

  return (
    <div className="space-y-5">
      {/* Payment breakdown */}
      <div className="bg-teal-50 rounded-xl p-4 text-sm">
        <h3 className="font-semibold text-teal-800 mb-3">Payment breakdown</h3>
        <div className="space-y-1.5">
          <div className="flex justify-between text-gray-700">
            <span>Session with {therapistName}</span>
            <span>₹{totalRupees}</span>
          </div>
          <div className="flex justify-between text-gray-500 text-xs">
            <span>Platform fee</span>
            <span>₹{platformFeeRupees}</span>
          </div>
          <div className="flex justify-between text-xs text-gray-400">
            <span>Razorpay processing fee (~est.)</span>
            <span>~₹{((orderData?.amount || 0) * 0.02 / 100).toFixed(2)}</span>
          </div>
          <div className="border-t border-teal-200 pt-1.5 flex justify-between font-semibold text-teal-800">
            <span>You pay</span>
            <span>₹{totalRupees}</span>
          </div>
          <div className="flex justify-between text-xs text-gray-400">
            <span>Therapist receives</span>
            <span>₹{therapistReceives}</span>
          </div>
        </div>
      </div>

      {error && <p className="text-red-500 text-sm">{error}</p>}

      <button
        onClick={handlePay}
        disabled={loading || !orderData}
        className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition disabled:opacity-50">
        {loading ? 'Opening payment...' : `Pay ₹${totalRupees} via Razorpay`}
      </button>

      <p className="text-xs text-gray-400 text-center">
        Secured by Razorpay · Supports UPI, cards, net banking & wallets
      </p>
    </div>
  )
}
