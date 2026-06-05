import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import AdminPolicy from '@/components/AdminPolicy'

export default async function AdminPolicyPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: admin } = await supabase
    .from('admins').select('id').eq('id', user.id).single()
  if (!admin) redirect('/dashboard')

  const { data: policy } = await supabase
    .from('cancellation_policies').select('*').limit(1).single()

  return <AdminPolicy policy={policy} adminId={user.id} />
}