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

  // Platform settings
  const { data: aiSetting } = await supabase
    .from('platform_settings').select('value').eq('key', 'ai_notes_enabled').single()
  const { data: storageSetting } = await supabase
    .from('platform_settings').select('value').eq('key', 'ai_notes_storage_enabled').single()

  const platformAIEnabled = aiSetting?.value === true || aiSetting?.value === 'true'
  const aiStorageEnabled = storageSetting?.value === true || storageSetting?.value === 'true'

  const { data: therapist } = await supabase
    .from('therapists').select('*').eq('id', user.id).single()

  const { data: sessions } = await supabase
    .from('sessions')
    .select(`id, scheduled_at, client_id, profiles!sessions_client_id_fkey (full_name)`)
    .eq('therapist_id', user.id)
    .eq('status', 'completed')
    .order('scheduled_at', { ascending: false })
    .limit(20)

  const clientIds = [...new Set((sessions || []).map((s: any) => s.client_id))]

  const { data: consentRecords } = await supabase
    .from('ai_notes_consent')
    .select('*, client:profiles!ai_notes_consent_client_id_fkey(full_name, email)')
    .eq('therapist_id', user.id)

  const { data: allClients } = await supabase
    .from('profiles')
    .select('id, full_name, email')
    .in('id', clientIds.length > 0 ? clientIds : ['00000000-0000-0000-0000-000000000000'])

  return (
    <AINotes
      profile={profile}
      therapist={therapist}
      sessions={sessions || []}
      platformAIEnabled={platformAIEnabled}
      aiStorageEnabled={aiStorageEnabled}
      consentRecords={consentRecords || []}
      allClients={allClients || []}
    />
  )
}
