import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import BookingForm from '@/components/BookingForm'

export default async function TherapistBookingPage({
  params
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  // Block therapists from booking themselves, but allow booking other therapists
  if (profile?.role === 'therapist' && id === user.id) redirect('/dashboard')

    const { data: therapist } = await supabase
    .from('therapists')
    .select(`*, profiles(id, full_name, email)`)
    .eq('id', id)
    .single()

  if (!therapist) redirect('/therapists')

  const { data: availability } = await supabase
    .from('availability')
    .select('*')
    .eq('therapist_id', id)

  const { data: existingSessions } = await supabase
    .from('sessions')
    .select('scheduled_at, duration_minutes')
    .eq('therapist_id', id)
    .in('status', ['pending', 'confirmed'])
    .gte('scheduled_at', new Date().toISOString())

  return (
    <BookingForm
      therapist={therapist}
      availability={availability || []}
      existingSessions={existingSessions || []}
      clientId={user.id}
    />
  )
}