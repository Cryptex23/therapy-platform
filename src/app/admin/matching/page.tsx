import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import AdminMatching from '@/components/AdminMatching'

export default async function AdminMatchingPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: admin } = await supabase
    .from('admins').select('id').eq('id', user.id).single()
  if (!admin) redirect('/dashboard')

  const { data: weights } = await supabase
    .from('matching_weights').select('*').limit(1).single()

  return <AdminMatching weights={weights} adminId={user.id} />
}