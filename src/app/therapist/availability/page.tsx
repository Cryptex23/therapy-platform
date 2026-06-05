import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import AvailabilityForm from '@/components/AvailabilityForm'

export default async function AvailabilityPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles').select('role').eq('id', user.id).single()
  if (profile?.role !== 'therapist') redirect('/dashboard')

  const { data: availability } = await supabase
    .from('availability').select('*').eq('therapist_id', user.id)

  const { data: overrides } = await supabase
    .from('availability_overrides')
    .select('*')
    .eq('therapist_id', user.id)
    .gte('date', new Date().toISOString().split('T')[0])
    .order('date', { ascending: true })

  const { data: admin } = await supabase
    .from('admins').select('id').eq('id', user.id).single()

  return (
    <AvailabilityForm
      userId={user.id}
      availability={availability || []}
      overrides={overrides || []}
      isAdmin={!!admin}
    />
  )
}