import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import AdminDashboard from '@/components/AdminDashboard'

export default async function AdminPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  // Check if user is admin
  const { data: admin } = await supabase
    .from('admins')
    .select('id')
    .eq('id', user.id)
    .single()

  if (!admin) redirect('/dashboard')
  
    const { data: therapistProfile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single()

    const isAlsoTherapist = therapistProfile?.role === 'therapist'

  // Get all therapists with their profiles
  const { data: therapists } = await supabase
    .from('therapists')
    .select(`
      *,
      profiles (
        full_name,
        email,
        created_at
      )
    `)
    .order('status', { ascending: true })

  return <AdminDashboard therapists={therapists || []} isAlsoTherapist={isAlsoTherapist} />
}