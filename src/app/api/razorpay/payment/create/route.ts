import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getRazorpay, RAZORPAY_PLATFORM_FEE_PAISE } from '@/lib/razorpay'
import { calculatePlatformFee } from '@/lib/stripe'
//import { getRazorpay } from '@/lib/razorpay'

export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { sessionId } = await request.json()

  const { data: session } = await supabase
    .from('sessions')
    .select(`
      *,
      therapist:profiles!sessions_therapist_id_fkey (id, full_name),
      therapist_data:therapists (hourly_rate, razorpay_account_id, payment_provider)
    `)
    .eq('id', sessionId)
    .eq('client_id', user.id)
    .single()

  if (!session) return NextResponse.json({ error: 'Session not found' }, { status: 404 })

  if (!session.therapist_data?.razorpay_account_id) {
    return NextResponse.json({ error: 'Therapist has not set up Razorpay' }, { status: 400 })
  }

  // Session amount in paise (₹ * 100)
  const sessionAmountPaise = Math.round((session.therapist_data?.hourly_rate || 2000) * 100)

  // Get subscription plan for fee calculation
  const { data: subscription } = await supabase
    .from('therapist_subscriptions')
    .select('*, plan:platform_plans(billing_type)')
    .eq('therapist_id', session.therapist_id)
    .single()

  const planType = subscription?.plan?.billing_type || 'monthly'
  const platformFeePaise = await calculatePlatformFee(session.therapist_id, planType, supabase)

  // Create Razorpay order with Route transfer
  const order = await fetch('https://api.razorpay.com/v1/orders', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Basic ${Buffer.from(
        `${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`
      ).toString('base64')}`,
    },
    body: JSON.stringify({
      amount: sessionAmountPaise,
      currency: 'INR',
      receipt: `session_${sessionId}`,
      transfers: [
        {
          account: session.therapist_data.razorpay_account_id,
          amount: sessionAmountPaise - platformFeePaise,
          currency: 'INR',
          notes: { session_id: sessionId },
          on_hold: 0,
        },
      ],
      notes: {
        session_id: sessionId,
        client_id: user.id,
        therapist_id: session.therapist_id,
        platform_fee: platformFeePaise,
        plan_type: planType,
      },
    }),
  })

  const orderData = await order.json()

  if (!orderData.id) {
    return NextResponse.json({ error: 'Failed to create order', details: orderData }, { status: 500 })
  }

  // Save pending payment
  await supabase.from('payments').insert({
    session_id: sessionId,
    client_id: user.id,
    therapist_id: session.therapist_id,
    razorpay_order_id: orderData.id,
    amount_total: sessionAmountPaise,
    amount_platform_fee: platformFeePaise,
    amount_stripe_fee: 0,
    amount_therapist_net: sessionAmountPaise - platformFeePaise,
    status: 'pending',
    payment_provider: 'razorpay',
    currency: 'inr',
  })

  return NextResponse.json({
    orderId: orderData.id,
    amount: sessionAmountPaise,
    currency: 'INR',
    keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
    therapistName: session.therapist?.full_name,
    platformFee: platformFeePaise,
  })
}