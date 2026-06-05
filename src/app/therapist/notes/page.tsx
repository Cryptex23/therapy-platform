import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import TherapistNotes from '@/components/TherapistNotes'

export default async function TherapistNotesPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles').select('*').eq('id', user.id).single()
  if (profile?.role !== 'therapist') redirect('/dashboard')

  // Get ALL sessions for this therapist regardless of status
  const { data: sessions } = await supabase
    .from('sessions')
    .select('client_id, status')
    .eq('therapist_id', user.id)

  // Get unique client IDs
  const clientIds = [...new Set((sessions || []).map((s: any) => s.client_id))]

  // Fetch client profiles directly
  const { data: clientProfiles } = await supabase
    .from('profiles')
    .select('id, full_name, email, avatar_url')
    .in('id', clientIds.length > 0 ? clientIds : ['00000000-0000-0000-0000-000000000000'])

  const clients = clientProfiles || []

  const { data: therapistNotes } = await supabase
    .from('notes')
    .select('*')
    .eq('therapist_id', user.id)
    .eq('type', 'therapist_to_client')
    .eq('is_thread_message', false)
    .order('created_at', { ascending: false })

  const { data: threadMessages } = await supabase
    .from('notes')
    .select('*')
    .eq('therapist_id', user.id)
    .eq('is_thread_message', true)
    .order('created_at', { ascending: true })

  const { data: clientNotes } = await supabase
    .from('notes')
    .select('*')
    .eq('therapist_id', user.id)
    .eq('type', 'client_to_therapist')
    .eq('is_thread_message', false)
    .order('created_at', { ascending: false })

  return (
    <TherapistNotes
      profile={profile}
      clients={clients}
      therapistNotes={therapistNotes || []}
      clientNotes={clientNotes || []}
      threadMessages={threadMessages || []}
    />
  )
}