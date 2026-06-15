import ClientToolAccess from '@/components/ClientToolAccess'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import TherapistClientView from '@/components/TherapistClientView'

export default async function TherapistClientViewPage({
  params
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles').select('role').eq('id', user.id).single()
  if (profile?.role !== 'therapist') redirect('/dashboard')

  // Get client profile — no session check, just verify they exist
  const { data: client } = await supabase
    .from('profiles').select('*').eq('id', id).single()

  if (!client) redirect('/therapist/sessions')

  const { data: intake } = await supabase
    .from('intake_forms').select('*').eq('client_id', id).maybeSingle()

  const { data: sessions } = await supabase
    .from('sessions')
    .select('*')
    .eq('therapist_id', user.id)
    .eq('client_id', id)
    .order('scheduled_at', { ascending: false })

  const { data: notes } = await supabase
    .from('notes')
    .select('*')
    .eq('therapist_id', user.id)
    .eq('client_id', id)
    .order('created_at', { ascending: false })

  const { data: bundles } = await supabase
    .from('bundle_purchases')
    .select('*, bundle:session_bundles(name, session_count)')
    .eq('client_id', id)
    .eq('therapist_id', user.id)
    .eq('status', 'active')

  return (
    <TherapistClientView
      client={client}
      intake={intake || null}
      sessions={sessions || []}
      notes={notes || []}
      bundles={bundles || []}
      therapistId={user.id}
    />
  )
}