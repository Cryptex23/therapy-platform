import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import AdminCPD from '@/components/AdminCPD'

export default async function AdminCPDPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: admin } = await supabase
    .from('admins').select('id').eq('id', user.id).single()
  if (!admin) redirect('/dashboard')

  const { data: courses } = await supabase
    .from('cpd_courses')
    .select('*, enrollments:cpd_enrollments(count)')
    .order('created_at', { ascending: false })

  // Pending certificate approvals
  const { data: pendingCerts } = await supabase
    .from('cpd_enrollments')
    .select(`
      *,
      therapist:profiles!cpd_enrollments_therapist_id_fkey(full_name, email),
      course:cpd_courses(title, cpd_hours)
    `)
    .eq('status', 'completed')
    .eq('certificate_approved', false)
    .order('completed_at', { ascending: true })

  return <AdminCPD courses={courses || []} pendingCerts={pendingCerts || []} adminId={user.id} />
}