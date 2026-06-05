import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getStripe, calculatePlatformFee, PLATFORM_FEE_PENCE } from '@/lib/stripe'

export async function POST(request: NextRequest) {
    const stripe = getStripe()
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { sessionId } = await request.json()

  // Get session details
  const { data: session } = await supabase
    .from('sessions')
    .select(`
      *,
      therapist:profiles!sessions_therapist_id_fkey (id, full_name),
      therapist_data:therapists (hourly_rate)
    `)
    .eq('id', sessionId)
    .eq('client_id', user.id)
    .single()

  if (!session) return NextResponse.json({ error: 'Session not found' }, { status: 404 })
  if (session.status !== 'confirmed') return NextResponse.json({ error: 'Session not confirmed' }, { status: 400 })

  // Get therapist Stripe account
  const { data: stripeAccount } = await supabase
    .from('stripe_accounts')
    .select('stripe_account_id, charges_enabled')
    .eq('therapist_id', session.therapist_id)
    .single()

  if (!stripeAccount?.charges_enabled) {
    return NextResponse.json({ error: 'Therapist has not set up payments yet' }, { status: 400 })
  }

  // Get therapist subscription plan
  const { data: subscription } = await supabase
    .from('therapist_subscriptions')
    .select('*, plan:platform_plans(billing_type, percentage_rate)')
    .eq('therapist_id', session.therapist_id)
    .single()

  const planType = subscription?.plan?.billing_type || 'monthly'

  // Calculate platform fee with cap logic
  let platformFeePence = await calculatePlatformFee(
    session.therapist_id,
    planType,
    supabase
  )

  // Handle percentage-based plans
  if (planType === 'percentage' && subscription?.plan?.percentage_rate) {
    const sessionAmountPence = Math.round((session.therapist_data?.hourly_rate || 0) * 100)
    platformFeePence = Math.round(sessionAmountPence * (subscription.plan.percentage_rate / 100))
  }

  const sessionAmountPence = Math.round((session.therapist_data?.hourly_rate || 80) * 100)

  // Create payment intent with destination charge
  const paymentIntent = await stripe.paymentIntents.create({
    amount: sessionAmountPence,
    currency: 'gbp',
    payment_method_types: ['card'],
    application_fee_amount: platformFeePence,
    transfer_data: {
      destination: stripeAccount.stripe_account_id,
    },
    metadata: {
      session_id: sessionId,
      client_id: user.id,
      therapist_id: session.therapist_id,
      platform_fee_pence: platformFeePence,
      plan_type: planType,
    },
    description: `Therapy session with ${session.therapist?.full_name}`,
  })

  // Save pending payment record
  await supabase.from('payments').insert({
    session_id: sessionId,
    client_id: user.id,
    therapist_id: session.therapist_id,
    stripe_payment_intent_id: paymentIntent.id,
    amount_total: sessionAmountPence,
    amount_platform_fee: platformFeePence,
    amount_stripe_fee: 0, // calculated after charge
    amount_therapist_net: sessionAmountPence - platformFeePence,
    status: 'pending',
    metadata: { plan_type: planType },
  })

  return NextResponse.json({
    clientSecret: paymentIntent.client_secret,
    sessionAmount: sessionAmountPence,
    platformFee: platformFeePence,
    therapistNet: sessionAmountPence - platformFeePence,
  })
}