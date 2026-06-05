import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import CPDCertificate from '@/components/CPDCertificate'

export default async function CertificatePage({
  params
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: enrollment } = await supabase
    .from('cpd_enrollments')
    .select('*')
    .eq('course_id', id)
    .eq('therapist_id', user.id)
    .single()

  if (!enrollment || enrollment.status !== 'completed') {
    redirect(`/cpd/${id}`)
  }

  // Check admin has approved certificate
  if (!enrollment.certificate_approved) {
    redirect(`/cpd/${id}?certificate=pending`)
  }

  const { data: course } = await supabase
    .from('cpd_courses').select('*').eq('id', id).single()

  const { data: profile } = await supabase
    .from('profiles').select('*').eq('id', user.id).single()

  return (
    <CPDCertificate
      course={course}
      profile={profile}
      enrollment={enrollment}
    />
  )
}