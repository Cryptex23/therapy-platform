import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import TherapistProfileForm from '@/components/TherapistProfileForm'

export default async function TherapistProfilePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles').select('*').eq('id', user.id).single()
  if (!profile || profile.role !== 'therapist') redirect('/dashboard')

  const { data: therapist } = await supabase
    .from('therapists').select('*').eq('id', user.id).single()

  const { data: reviews } = await supabase
    .from('reviews')
    .select(`
      *,
      client:profiles!reviews_client_id_fkey (full_name)
    `)
    .eq('therapist_id', user.id)
    .eq('status', 'approved')
    .order('created_at', { ascending: false })

  return (
    <TherapistProfileForm
      profile={profile}
      therapist={therapist}
      reviews={reviews || []}
    />
  )
}