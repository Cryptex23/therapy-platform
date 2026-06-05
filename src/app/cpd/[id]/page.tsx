import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import CPDCoursePage from '@/components/CPDCoursePage'

export default async function CoursePage({
  params
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: course } = await supabase
    .from('cpd_courses')
    .select('*')
    .eq('id', id)
    .eq('is_published', true)
    .single()

  if (!course) redirect('/cpd')

  const { data: modules } = await supabase
    .from('cpd_modules')
    .select('*')
    .eq('course_id', id)
    .order('display_order')

  const { data: profile } = user
    ? await supabase.from('profiles').select('*').eq('id', user.id).single()
    : { data: null }

  const { data: enrollment } = user
    ? await supabase
        .from('cpd_enrollments')
        .select('*')
        .eq('course_id', id)
        .eq('therapist_id', user.id)
        .single()
    : { data: null }

  const { data: moduleProgress } = enrollment
    ? await supabase
        .from('cpd_module_progress')
        .select('*')
        .eq('enrollment_id', enrollment.id)
    : { data: [] }

  return (
    <CPDCoursePage
      course={course}
      modules={modules || []}
      profile={profile}
      enrollment={enrollment}
      moduleProgress={moduleProgress || []}
      user={user}
    />
  )
}