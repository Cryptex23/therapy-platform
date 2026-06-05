import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getStripe } from '@/lib/stripe'

export async function POST(request: NextRequest) {
  const stripe = getStripe()
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data: profile } = await supabase
    .from('profiles').select('*').eq('id', user.id).single()

  if (profile?.role !== 'therapist') {
    return NextResponse.json({ error: 'Only therapists can connect Stripe' }, { status: 403 })
  }

  // Check if already has a Stripe account
  const { data: existing } = await supabase
    .from('stripe_accounts')
    .select('stripe_account_id, onboarding_complete')
    .eq('therapist_id', user.id)
    .single()

  let accountId: string

  if (existing?.stripe_account_id) {
    accountId = existing.stripe_account_id
  } else {
    // Create new Connect account
    const account = await stripe.accounts.create({
      type: 'express',
      country: 'GB',
      email: profile.email,
      capabilities: {
        card_payments: { requested: true },
        transfers: { requested: true },
      },
      business_profile: {
        name: profile.full_name || undefined,
        product_description: 'Online therapy and counselling services',
        mcc: '8049', // Health practitioners
      },
      metadata: { therapist_id: user.id },
    })

    accountId = account.id

    await supabase.from('stripe_accounts').insert({
      therapist_id: user.id,
      stripe_account_id: accountId,
      account_status: 'pending',
    })
  }

  // Create onboarding link
  const origin = request.headers.get('origin') || 'https://therapyconnect-app.vercel.app'
  const accountLink = await stripe.accountLinks.create({
    account: accountId,
    refresh_url: `${origin}/therapist/billing?stripe=refresh`,
    return_url: `${origin}/therapist/billing?stripe=success`,
    type: 'account_onboarding',
  })

  return NextResponse.json({ url: accountLink.url })
}