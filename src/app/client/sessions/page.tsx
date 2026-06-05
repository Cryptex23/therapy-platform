import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import ClientSessions from '@/components/ClientSessions'

export default async function ClientSessionsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles').select('*').eq('id', user.id).single()

  const { data: sessions } = await supabase
    .from('sessions')
    .select(`
      *,
      profiles!sessions_therapist_id_fkey (full_name, email)
    `)
    .eq('client_id', user.id)
    .order('scheduled_at', { ascending: false })

  const { data: reviews } = await supabase
    .from('reviews').select('therapist_id').eq('client_id', user.id)

  const { data: policy } = await supabase
    .from('cancellation_policies').select('*').limit(1).single()

  const reviewedTherapistIds = (reviews || []).map(r => r.therapist_id)

  return (
    <ClientSessions
      sessions={sessions || []}
      profile={profile}
      existingReviews={reviewedTherapistIds}
      policy={policy}
    />
  )
}