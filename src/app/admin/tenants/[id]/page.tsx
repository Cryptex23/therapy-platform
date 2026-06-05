import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import TenantEditor from '@/components/TenantEditor'

export default async function TenantEditPage({
  params
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: admin } = await supabase
    .from('admins').select('id').eq('id', user.id).single()
  if (!admin) redirect('/dashboard')

  const { data: tenant } = await supabase
    .from('tenants').select('*').eq('id', id).single()

  if (!tenant) redirect('/admin/tenants')

  const { data: tenantAdmins } = await supabase
    .from('tenant_admins')
    .select('*, user:profiles(full_name, email)')
    .eq('tenant_id', id)

  return <TenantEditor tenant={tenant} tenantAdmins={tenantAdmins || []} />
}