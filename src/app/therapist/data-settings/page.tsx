import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import TherapistDataSettings from '@/components/TherapistDataSettings'

export default async function TherapistDataSettingsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles').select('*').eq('id', user.id).single()
  if (profile?.role !== 'therapist') redirect('/dashboard')

  const { data: settings } = await supabase
    .from('therapist_data_settings').select('*').eq('therapist_id', user.id).single()

  return <TherapistDataSettings profile={profile} settings={settings} />
}