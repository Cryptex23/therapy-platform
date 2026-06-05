import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getStripe } from '@/lib/stripe'

export async function GET(request: NextRequest) {
  const stripe = getStripe()
    const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data: stripeAccount } = await supabase
    .from('stripe_accounts')
    .select('*')
    .eq('therapist_id', user.id)
    .single()

  if (!stripeAccount) {
    return NextResponse.json({ connected: false })
  }

  // Refresh from Stripe
  const account = await stripe.accounts.retrieve(stripeAccount.stripe_account_id)

  const updated = {
    payouts_enabled: account.payouts_enabled,
    charges_enabled: account.charges_enabled,
    onboarding_complete: account.details_submitted,
    account_status: account.payouts_enabled ? 'active' : 'pending',
  }

  await supabase
    .from('stripe_accounts')
    .update({ ...updated, updated_at: new Date().toISOString() })
    .eq('therapist_id', user.id)

  return NextResponse.json({
    connected: true,
    ...updated,
    stripe_account_id: stripeAccount.stripe_account_id,
  })
}