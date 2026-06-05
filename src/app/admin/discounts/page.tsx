import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import AdminDiscounts from '@/components/AdminDiscounts'

export default async function AdminDiscountsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: admin } = await supabase
    .from('admins').select('id').eq('id', user.id).single()
  if (!admin) redirect('/dashboard')

  const { data: codes } = await supabase
    .from('discount_codes')
    .select('*')
    .order('created_at', { ascending: false })

  return <AdminDiscounts codes={codes || []} adminId={user.id} />
}