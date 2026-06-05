import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import AINotes from '@/components/AINotes'

export default async function AINotesPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles').select('*').eq('id', user.id).single()
  if (profile?.role !== 'therapist') redirect('/dashboard')

  // Get recent completed sessions
  const { data: sessions } = await supabase
    .from('sessions')
    .select(`
      id, scheduled_at, client_id,
      profiles!sessions_client_id_fkey (full_name)
    `)
    .eq('therapist_id', user.id)
    .eq('status', 'completed')
    .order('scheduled_at', { ascending: false })
    .limit(20)

  return <AINotes profile={profile} sessions={sessions || []} />
}