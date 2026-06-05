import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import crypto from 'crypto'

export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const {
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature,
    sessionId,
  } = await request.json()

  // Verify signature
  const body = razorpay_order_id + '|' + razorpay_payment_id
  const expectedSignature = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET!)
    .update(body)
    .digest('hex')

  if (expectedSignature !== razorpay_signature) {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }

  // Update payment record
  await supabase.from('payments').update({
    status: 'succeeded',
    razorpay_payment_id,
  }).eq('razorpay_order_id', razorpay_order_id)

  // Confirm session
  await supabase.from('sessions')
    .update({ status: 'confirmed' })
    .eq('id', sessionId)

  // Send confirmation email
  await fetch(`${process.env.NEXT_PUBLIC_APP_URL}/api/reminders/confirm`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sessionId }),
  })

  return NextResponse.json({ ok: true })
}