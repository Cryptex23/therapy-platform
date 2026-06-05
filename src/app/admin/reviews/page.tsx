import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import AdminReviews from '@/components/AdminReviews'

export default async function AdminReviewsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: admin } = await supabase
    .from('admins').select('id').eq('id', user.id).single()
  if (!admin) redirect('/dashboard')

  const { data: reviews } = await supabase
    .from('reviews')
    .select(`
      *,
      client:profiles!reviews_client_id_fkey (full_name, email),
      therapist:profiles!reviews_therapist_id_fkey (full_name)
    `)
    .order('created_at', { ascending: false })

  return <AdminReviews reviews={reviews || []} />
}