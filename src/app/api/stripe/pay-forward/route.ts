import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getStripe } from '@/lib/stripe'

export async function POST(request: NextRequest) {
    const stripe = getStripe()
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { amount, message, isAnonymous } = await request.json()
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
          name: 'Pay Forward Fund',
          description: 'Helping fund therapy for those who cannot afford it',
        },
        unit_amount: amount,
      },
      quantity: 1,
    }],
    mode: 'payment',
    success_url: `${origin}/pay-forward?contributed=true`,
    cancel_url: `${origin}/pay-forward`,
    metadata: {
      type: 'pay_forward',
      user_id: user?.id || 'anonymous',
      message: message || '',
      is_anonymous: String(isAnonymous),
    },
  })

  return NextResponse.json({ url: session.url })
}