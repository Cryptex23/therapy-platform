import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import CPDCheckout from '@/components/CPDCheckout'

export default async function CPDCheckoutPage({
  params
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect(`/signup?redirect=/cpd/${id}/checkout`)

  const { data: profile } = await supabase
    .from('profiles').select('*').eq('id', user.id).single()

  if (profile?.role !== 'therapist') redirect('/cpd')

  const { data: course } = await supabase
    .from('cpd_courses').select('*').eq('id', id).eq('is_published', true).single()

  if (!course) redirect('/cpd')

  // Already enrolled?
  const { data: existing } = await supabase
    .from('cpd_enrollments')
    .select('id')
    .eq('course_id', id)
    .eq('therapist_id', user.id)
    .single()

  if (existing) redirect(`/cpd/${id}`)

  return <CPDCheckout course={course} profile={profile} />
}