import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import AdminTenants from '@/components/AdminTenants'

export default async function AdminTenantsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: admin } = await supabase
    .from('admins').select('id').eq('id', user.id).single()
  if (!admin) redirect('/dashboard')

  const { data: tenants } = await supabase
    .from('tenants')
    .select('*, owner:profiles(full_name, email)')
    .order('created_at', { ascending: false })

  return <AdminTenants tenants={tenants || []} />
}