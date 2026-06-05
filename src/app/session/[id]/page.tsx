import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import SessionRoom from '@/components/SessionRoom'

export default async function SessionRoomPage({
  params
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles').select('*').eq('id', user.id).single()

  const { data: session } = await supabase
    .from('sessions')
    .select(`
      *,
      therapist:profiles!sessions_therapist_id_fkey (full_name, email),
      client:profiles!sessions_client_id_fkey (full_name, email)
    `)
    .eq('id', id)
    .single()

  if (!session) redirect('/dashboard')

  // Check user is part of this session
  const isTherapist = session.therapist_id === user.id
  const isClient = session.client_id === user.id
  if (!isTherapist && !isClient) redirect('/dashboard')

  // Only allow joining confirmed online sessions
  if (session.session_type !== 'online') redirect('/dashboard')
  if (session.status !== 'confirmed') redirect('/dashboard')

  return (
    <SessionRoom
      session={session}
      profile={profile}
      isTherapist={isTherapist}
    />
  )
}