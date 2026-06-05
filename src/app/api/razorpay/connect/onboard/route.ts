import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
//import { razorpay } from '@/lib/razorpay'
import { getRazorpay } from '@/lib/razorpay'

export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data: profile } = await supabase
    .from('profiles').select('*').eq('id', user.id).single()

  const { data: therapist } = await supabase
    .from('therapists').select('*').eq('id', user.id).single()

  // Check if already has Razorpay account
  if (therapist?.razorpay_account_id) {
    return NextResponse.json({
      accountId: therapist.razorpay_account_id,
      alreadyExists: true,
    })
  }

  try {
    // Create linked account on Razorpay Route
    const razorpay = getRazorpay()

    // Use Razorpay's stakeholder API to create linked account
    const response = await fetch('https://api.razorpay.com/v2/accounts', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Basic ${Buffer.from(
          `${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`
        ).toString('base64')}`,
      },
      body: JSON.stringify({
        email: profile.email,
        profile: {
          category: 'healthcare',
          subcategory: 'clinic',
          description: 'Independent therapy and counselling services',
          addresses: {
            registered: {
              street1: '123 Main Street',
              city: 'Mumbai',
              state: 'MH',
              postal_code: '400001',
              country: 'IN',
            },
          },
        },
        legal_business_name: profile.full_name || 'Therapist',
        business_type: 'individual',
        legal_info: {
          pan: '',
          gst: '',
        },
        contact_name: profile.full_name || 'Therapist',
        contact_info: {
          operational_addresses: [{
            street1: '123 Main Street',
            city: 'Mumbai',
            state: 'MH',
            postal_code: '400001',
            country: 'IN',
          }],
          contact_mobile: profile.phone || '',
        },
      }),
    })

    const accountData = await response.json()

    if (accountData.id) {
      await supabase.from('therapists').update({
        razorpay_account_id: accountData.id,
        payment_provider: 'razorpay',
      }).eq('id', user.id)

      return NextResponse.json({
        accountId: accountData.id,
        dashboardUrl: `https://dashboard.razorpay.com/`,
      })
    }

    return NextResponse.json({ error: 'Failed to create account', details: accountData }, { status: 500 })
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}