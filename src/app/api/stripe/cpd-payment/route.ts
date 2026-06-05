import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getStripe } from '@/lib/stripe'

export async function POST(request: NextRequest) {
    const stripe = getStripe()
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { courseId } = await request.json()

  const { data: course } = await supabase
    .from('cpd_courses')
    .select('*')
    .eq('id', courseId)
    .eq('is_published', true)
    .single()

  if (!course) return NextResponse.json({ error: 'Course not found' }, { status: 404 })
  if (course.is_free || course.price_gbp === 0) {
    return NextResponse.json({ error: 'This course is free — no payment needed' }, { status: 400 })
  }

  const paymentIntent = await stripe.paymentIntents.create({
    amount: Math.round(course.price_gbp * 100),
    currency: 'gbp',
    metadata: {
      type: 'cpd_course',
      course_id: courseId,
      therapist_id: user.id,
    },
    description: `CPD Course: ${course.title}`,
  })

  return NextResponse.json({ clientSecret: paymentIntent.client_secret })
}