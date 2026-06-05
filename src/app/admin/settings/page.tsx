import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import AdminSettings from '@/components/AdminSettings'

export default async function AdminSettingsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: admin } = await supabase
    .from('admins').select('id').eq('id', user.id).single()
  if (!admin) redirect('/dashboard')

  const { data: settings } = await supabase
    .from('platform_settings').select('*')

  const { data: tools } = await supabase
    .from('assessment_tools').select('*').order('category')

  return <AdminSettings settings={settings || []} tools={tools || []} adminId={user.id} />
}