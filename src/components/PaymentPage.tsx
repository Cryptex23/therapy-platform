'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import NavBar from '@/components/NavBar'
import PaymentForm from '@/components/PaymentForm'
import RazorpayPaymentForm from '@/components/RazorpayPaymentForm'

export default function PaymentPage({
  session,
  profile,
  paymentProvider,
}: {
  session: any
  profile: any
  paymentProvider: 'stripe' | 'razorpay'
}) {
  const router = useRouter()
  const [paid, setPaid] = useState(false)
  const sessionAmountPence = Math.round((session.therapist_data?.hourly_rate || 80) * 100)

  if (paid) {
    return (
      <main className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="bg-white rounded-2xl p-10 max-w-md w-full text-center shadow-sm">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-3xl">✓</span>
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Payment successful!</h2>
          <p className="text-gray-500 mb-2">
            Your session with {session.therapist?.full_name} is confirmed.
          </p>
          <p className="text-sm text-gray-400 mb-6">
            A confirmation email with a calendar invite has been sent to you.
          </p>
          <button
            onClick={() => router.push('/client/sessions')}
            className="w-full bg-teal-600 text-white py-3 rounded-lg font-medium hover:bg-teal-700 transition">
            View my sessions
          </button>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <NavBar
        role="client"
        fullName={profile.full_name || profile.email}
        avatarUrl={profile.avatar_url}
      />
      <div className="max-w-md mx-auto px-8 py-10">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Complete your booking</h2>
        <p className="text-gray-500 mb-6">
          Pay securely to confirm your session with {session.therapist?.full_name}.
        </p>

        {/* Session summary */}
        <div className="bg-white rounded-xl p-4 shadow-sm mb-4">
          <div className="flex items-center gap-3">
            {session.therapist_avatar ? (
              <img src={session.therapist_avatar} alt=""
                className="w-10 h-10 rounded-full object-cover" />
            ) : (
              <div className="w-10 h-10 rounded-full bg-teal-100 flex items-center justify-center">
                <span className="text-teal-600 font-semibold">
                  {session.therapist?.full_name?.[0] || '?'}
                </span>
              </div>
            )}
            <div>
              <p className="font-medium text-gray-800">{session.therapist?.full_name}</p>
              <p className="text-xs text-gray-500">
                {new Date(session.scheduled_at).toLocaleDateString('en-GB', {
                  weekday: 'long', day: 'numeric', month: 'long'
                })} at {new Date(session.scheduled_at).toLocaleTimeString('en-GB', {
                  hour: '2-digit', minute: '2-digit'
                })}
              </p>
              <p className="text-xs text-gray-400">
                {session.session_type === 'online' ? '🎥 Online' : '🏢 In person'} ·{' '}
                {session.duration_minutes} minutes
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm">
          {paymentProvider === 'razorpay' ? (
            <RazorpayPaymentForm
              sessionId={session.id}
              clientName={profile.full_name || ''}
              clientEmail={profile.email || ''}
              therapistName={session.therapist?.full_name || 'your therapist'}
              onSuccess={() => setPaid(true)}
            />
          ) : (
            <PaymentForm
              sessionId={session.id}
              sessionAmount={sessionAmountPence}
              platformFee={500}
              therapistName={session.therapist?.full_name || 'your therapist'}
              onSuccess={() => setPaid(true)}
            />
          )}
        </div>

        {/* Cancellation policy reminder */}
        <div className="mt-4 bg-gray-50 border border-gray-200 rounded-xl p-4 text-xs text-gray-500">
          <p className="font-medium text-gray-600 mb-1">Cancellation policy</p>
          <p>🟢 7+ days notice → full refund</p>
          <p>🟡 3–7 days notice → 50% refund</p>
          <p>🔴 Within 24 hours → no refund</p>
        </div>
      </div>
    </main>
  )
}