import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import IntakeForm from '@/components/IntakeForm'

export default async function IntakePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles').select('*').eq('id', user.id).single()
  if (profile?.role !== 'client') redirect('/dashboard')

  const { data: intake } = await supabase
    .from('intake_forms').select('*').eq('client_id', user.id).single()

  return <IntakeForm profile={profile} existing={intake} />
}