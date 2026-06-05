import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import PaymentPage from '@/components/PaymentPage'

export default async function PayPage({
  params
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: session } = await supabase
    .from('sessions')
    .select(`
      *,
      therapist:profiles!sessions_therapist_id_fkey (full_name, avatar_url),
      therapist_data:therapists (hourly_rate, payment_provider)
    `)
    .eq('id', id)
    .eq('client_id', user.id)
    .single()

  if (!session) redirect('/dashboard')

  // Check if already paid
  const { data: existingPayment } = await supabase
    .from('payments')
    .select('id, status')
    .eq('session_id', id)
    .eq('status', 'succeeded')
    .single()

  if (existingPayment) redirect('/client/sessions')

  const { data: profile } = await supabase
    .from('profiles').select('*').eq('id', user.id).single()

  // Determine payment provider from therapist's settings
  const paymentProvider = session.therapist_data?.payment_provider === 'razorpay'
    ? 'razorpay'
    : 'stripe'

  return (
    <PaymentPage
      session={session}
      profile={profile}
      paymentProvider={paymentProvider}
    />
  )
}