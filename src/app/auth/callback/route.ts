import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const tokenHash = searchParams.get('token_hash')
  const type = searchParams.get('type')
  const next = searchParams.get('next') ?? '/dashboard'
  const error = searchParams.get('error')

  // If Supabase returns an error, redirect to reset page with error
  if (error) {
    return NextResponse.redirect(`${origin}/reset-password?error=${error}`)
  }

  if (tokenHash) {
    const supabase = await createClient()
    const { error: otpError } = await supabase.auth.verifyOtp({
      token_hash: tokenHash,
      type: (type as any) ?? 'recovery',
    })
    if (!otpError) {
      return NextResponse.redirect(`${origin}${next}`)
    }
  }

  if (code) {
    const supabase = await createClient()
    const { error: codeError } = await supabase.auth.exchangeCodeForSession(code)
    if (!codeError) {
      return NextResponse.redirect(`${origin}${next}`)
    }
  }

  return NextResponse.redirect(`${origin}/login?error=auth_callback_failed`)
}