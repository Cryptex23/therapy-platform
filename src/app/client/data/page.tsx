import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import ClientDataRights from '@/components/ClientDataRights'

export default async function ClientDataPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles').select('*').eq('id', user.id).single()

  const { data: toolResults } = await supabase
    .from('tool_results').select('*, tool:assessment_tools(name)')
    .eq('user_id', user.id).order('completed_at', { ascending: false })

  const { data: notes } = await supabase
    .from('notes').select('id, type, created_at, title')
    .eq('client_id', user.id).order('created_at', { ascending: false })

  return (
    <ClientDataRights
      profile={profile}
      toolResults={toolResults || []}
      notes={notes || []}
    />
  )
}