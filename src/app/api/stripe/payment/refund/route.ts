import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getStripe } from '@/lib/stripe'

export async function POST(request: NextRequest) {
    const stripe = getStripe()
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { paymentId, reason, refundType } = await request.json()

  const { data: payment } = await supabase
    .from('payments')
    .select('*')
    .eq('id', paymentId)
    .single()

  if (!payment) return NextResponse.json({ error: 'Payment not found' }, { status: 404 })
  if (payment.status !== 'succeeded') return NextResponse.json({ error: 'Payment not refundable' }, { status: 400 })

  // Get cancellation policy
  const { data: policy } = await supabase
    .from('cancellation_policies').select('*').limit(1).single()

  // Calculate refund amount based on policy and timing
  const session = await supabase.from('sessions').select('scheduled_at').eq('id', payment.session_id).single()
  const hoursUntil = session.data
    ? (new Date(session.data.scheduled_at).getTime() - Date.now()) / (1000 * 60 * 60)
    : 0

  let refundAmount = 0
  if (refundType === 'full' || hoursUntil >= (policy?.full_refund_hours || 168)) {
    refundAmount = payment.amount_total
  } else if (hoursUntil >= (policy?.partial_refund_hours || 72)) {
    refundAmount = Math.round(payment.amount_total * ((policy?.partial_refund_percentage || 50) / 100))
  }

  if (refundAmount === 0) {
    return NextResponse.json({ error: 'No refund applicable based on cancellation policy' }, { status: 400 })
  }

  const refund = await stripe.refunds.create({
    charge: payment.stripe_charge_id,
    amount: refundAmount,
    reason: 'requested_by_customer',
    metadata: { reason, payment_id: paymentId },
  })

  await supabase.from('payments').update({
    status: 'refunded',
    refund_amount: refundAmount,
    refund_reason: reason,
  }).eq('id', paymentId)

  return NextResponse.json({ refunded: true, amount: refundAmount })
}