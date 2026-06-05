import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import AdminCPDModuleEditor from '@/components/AdminCPDModuleEditor'

export default async function AdminCPDModuleEditorPage({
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

  const { data: course } = await supabase
    .from('cpd_courses').select('*').eq('id', id).single()
  if (!course) redirect('/admin/cpd')

  const { data: modules } = await supabase
    .from('cpd_modules')
    .select('*')
    .eq('course_id', id)
    .order('display_order')

  return <AdminCPDModuleEditor course={course} modules={modules || []} />
}