import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import ClientNotes from '@/components/ClientNotes'

export default async function ClientNotesPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles').select('*').eq('id', user.id).single()
  if (profile?.role !== 'client') redirect('/dashboard')

  const { data: notes } = await supabase
    .from('notes')
    .select('*')
    .eq('client_id', user.id)
    .eq('is_thread_message', false)
    .order('created_at', { ascending: false })

  const { data: threadMessages } = await supabase
    .from('notes')
    .select('*')
    .eq('client_id', user.id)
    .eq('is_thread_message', true)
    .order('created_at', { ascending: true })

  const { data: session } = await supabase
    .from('sessions')
    .select('therapist_id, profiles!sessions_therapist_id_fkey(full_name)')
    .eq('client_id', user.id)
    .in('status', ['confirmed', 'completed'])
    .order('scheduled_at', { ascending: false })
    .limit(1)
    .single()

  return (
    <ClientNotes
      profile={profile}
      notes={notes || []}
      threadMessages={threadMessages || []}
      therapistId={session?.therapist_id || null}
      therapistName={(session?.profiles as any)?.full_name || null}
    />
  )
}