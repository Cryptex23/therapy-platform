import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import ClientProfileForm from '@/components/ClientProfileForm'

export default async function ClientProfilePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  if (!profile || profile.role !== 'client') redirect('/dashboard')

  return <ClientProfileForm profile={profile} />
}