import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import TherapistSessions from '@/components/TherapistSessions'

export default async function TherapistSessionsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'therapist') redirect('/dashboard')

  const { data: sessions } = await supabase
    .from('sessions')
    .select(`
      *,
      profiles!sessions_client_id_fkey (
        full_name,
        email
      )
    `)
    .eq('therapist_id', user.id)
    .order('scheduled_at', { ascending: true })

  return <TherapistSessions sessions={sessions || []} profile={profile} />
}