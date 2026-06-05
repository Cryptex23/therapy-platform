import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getStripe } from '@/lib/stripe'

export async function POST(request: NextRequest) {
    const stripe = getStripe()
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { amount } = await request.json()
  if (!amount || amount < 100) {
    return NextResponse.json({ error: 'Minimum contribution is £1' }, { status: 400 })
  }

  const origin = request.headers.get('origin') || 'https://therapyconnect-app.vercel.app'

  const session = await stripe.checkout.sessions.create({
    payment_method_types: ['card'],
    line_items: [{
      price_data: {
        currency: 'gbp',
        product_data: {
          name: 'TherapyConnect — voluntary contribution',
          description: 'Thank you for supporting TherapyConnect!',
        },
        unit_amount: amount,
      },
      quantity: 1,
    }],
    mode: 'payment',
    success_url: `${origin}/therapist/sessions?contribution=success`,
    cancel_url: `${origin}/therapist/sessions`,
    metadata: {
      type: 'voluntary_contribution',
      user_id: user.id,
    },
  })

  return NextResponse.json({ url: session.url })
}