import { NextRequest, NextResponse } from 'next/server'
import { getStripe, recordPlatformFee } from '@/lib/stripe'
import { createClient } from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
    const stripe = getStripe()
  const body = await request.text()
  const signature = request.headers.get('stripe-signature')!

  let event
  try {
    event = stripe.webhooks.constructEvent(body, signature, process.env.STRIPE_WEBHOOK_SECRET!)
  } catch (err) {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }

  const supabase = await createClient()

  switch (event.type) {

    case 'payment_intent.succeeded': {
      const pi = event.data.object as any

      // CPD course purchase
      if (pi.metadata?.type === 'cpd_course') {
        const { course_id, therapist_id } = pi.metadata
        await supabase.from('cpd_enrollments').insert({
          course_id,
          therapist_id,
          status: 'active',
          amount_paid: pi.amount / 100,
          payment_id: pi.id,
        })
        await supabase.rpc('increment_enrolled', {
          course_id_param: course_id,
        })
        break
      }

      // Session payment
      const { session_id, client_id, therapist_id, platform_fee_pence, plan_type } = pi.metadata

      await supabase.from('payments').update({
        status: 'succeeded',
        stripe_charge_id: pi.latest_charge,
      }).eq('stripe_payment_intent_id', pi.id)

      if (platform_fee_pence > 0) {
        await recordPlatformFee(therapist_id, plan_type, parseInt(platform_fee_pence), supabase)
      }

      await supabase.from('sessions').update({ status: 'confirmed' }).eq('id', session_id)
      break
    }

    case 'payment_intent.payment_failed': {
      const pi = event.data.object as any
      await supabase.from('payments').update({ status: 'failed' })
        .eq('stripe_payment_intent_id', pi.id)
      break
    }

    case 'charge.dispute.created': {
      const dispute = event.data.object as any
      const { data: payment } = await supabase
        .from('payments')
        .select('*, therapist:profiles!payments_therapist_id_fkey(email, full_name)')
        .eq('stripe_charge_id', dispute.charge)
        .single()

      if (payment) {
        await supabase.from('payments').update({
          status: 'disputed',
          dispute_id: dispute.id,
        }).eq('id', payment.id)

        console.log(`Dispute created for therapist ${payment.therapist?.full_name}: ${dispute.id}`)
      }
      break
    }

    case 'account.updated': {
      const account = event.data.object as any
      await supabase.from('stripe_accounts').update({
        payouts_enabled: account.payouts_enabled,
        charges_enabled: account.charges_enabled,
        onboarding_complete: account.details_submitted,
        account_status: account.payouts_enabled ? 'active' : 'pending',
        updated_at: new Date().toISOString(),
      }).eq('stripe_account_id', account.id)
      break
    }

    case 'checkout.session.completed': {
      const session = event.data.object as any

      if (session.metadata?.type === 'pay_forward') {
        await supabase.from('pay_forward_fund').insert({
          donor_id: session.metadata.user_id === 'anonymous'
            ? null
            : session.metadata.user_id,
          amount_pence: session.amount_total,
          currency: session.currency,
          stripe_payment_id: session.payment_intent,
          message: session.metadata.message || null,
          is_anonymous: session.metadata.is_anonymous === 'true',
        })
      }

      if (session.metadata?.type === 'voluntary_contribution') {
        console.log(`Voluntary contribution received: £${session.amount_total / 100}`)
      }
      break
    }

  }

  return NextResponse.json({ received: true })
}
