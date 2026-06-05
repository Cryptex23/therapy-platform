import { NextRequest, NextResponse } from 'next/server'
import crypto from 'crypto'
import { createClient } from '@/lib/supabase/server'
import { recordPlatformFee } from '@/lib/stripe'

export async function POST(request: NextRequest) {
  const body = await request.text()
  const signature = request.headers.get('x-razorpay-signature')!

  // Verify webhook signature
  const expectedSignature = crypto
    .createHmac('sha256', process.env.RAZORPAY_WEBHOOK_SECRET!)
    .update(body)
    .digest('hex')

  if (expectedSignature !== signature) {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }

  const event = JSON.parse(body)
  const supabase = await createClient()

  switch (event.event) {
    case 'payment.captured': {
      const payment = event.payload.payment.entity
      const { session_id, therapist_id, platform_fee, plan_type } = payment.notes

      await supabase.from('payments').update({
        status: 'succeeded',
        razorpay_payment_id: payment.id,
      }).eq('razorpay_order_id', payment.order_id)

      if (platform_fee > 0) {
        await recordPlatformFee(therapist_id, plan_type, parseInt(platform_fee), supabase)
      }

      await supabase.from('sessions')
        .update({ status: 'confirmed' })
        .eq('id', session_id)
      break
    }

    case 'payment.failed': {
      const payment = event.payload.payment.entity
      await supabase.from('payments').update({ status: 'failed' })
        .eq('razorpay_order_id', payment.order_id)
      break
    }

    case 'payment.dispute.created': {
      const dispute = event.payload.dispute.entity
      // Find payment and alert therapist
      const { data: payment } = await supabase
        .from('payments')
        .select('*, therapist:profiles!payments_therapist_id_fkey(email, full_name)')
        .eq('razorpay_payment_id', dispute.payment_id)
        .single()

      if (payment) {
        await supabase.from('payments').update({
          status: 'disputed',
          dispute_id: dispute.id,
        }).eq('id', payment.id)

        // Send alert to therapist
        await fetch(`${process.env.NEXT_PUBLIC_APP_URL}/api/reminders/dispute`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            therapistEmail: payment.therapist?.email,
            therapistName: payment.therapist?.full_name,
            disputeId: dispute.id,
            amount: dispute.amount,
            provider: 'razorpay',
          }),
        })
      }
      break
    }
  }

  return NextResponse.json({ received: true })
}