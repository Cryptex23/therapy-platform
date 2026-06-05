import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import AdminPlans from '@/components/AdminPlans'

export default async function AdminPlansPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: admin } = await supabase
    .from('admins').select('id').eq('id', user.id).single()
  if (!admin) redirect('/dashboard')

  const { data: plans } = await supabase
    .from('platform_plans').select('*').order('display_order')

  const { data: subscriptions } = await supabase
    .from('therapist_subscriptions')
    .select(`*, profiles(full_name, email), plan:platform_plans(name)`)

  return <AdminPlans plans={plans || []} subscriptions={subscriptions || []} />
}