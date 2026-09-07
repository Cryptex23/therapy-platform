export const dynamic = 'force-dynamic'
export const revalidate = 0
import { createClient } from '@/lib/supabase/server'
import TherapistDirectory from '@/components/TherapistDirectory'

export default async function TherapistsPage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()

  const { data: profile } = user
    ? await supabase.from('profiles').select('role, full_name, avatar_url').eq('id', user.id).single()
    : { data: null }

  // Fetch all approved therapists including hidden ones
const { data: therapists, error: therapistsError } = await supabase
  .from('therapists')
  .select(`
    *,
    profiles!therapists_id_fkey (
      id,
      full_name,
      avatar_url
    )
  `)
  .eq('status', 'approved')
  .order('created_at', { ascending: false })
  console.log('THERAPISTS ERROR:', therapistsError)
  console.log('THERAPISTS DATA:', JSON.stringify(therapists, null, 2))

  // Fetch approved reviews for rating calculation
  const { data: reviews } = await supabase
    .from('reviews')
    .select('therapist_id, rating')
    .eq('status', 'approved')

  // Build rating map
  const ratingMap: Record<string, { avg: number; count: number }> = {}
  ;(reviews || []).forEach(r => {
    if (!ratingMap[r.therapist_id]) {
      ratingMap[r.therapist_id] = { avg: 0, count: 0 }
    }
    ratingMap[r.therapist_id].count++
    ratingMap[r.therapist_id].avg += r.rating
  })
  Object.keys(ratingMap).forEach(id => {
    ratingMap[id].avg = Math.round((ratingMap[id].avg / ratingMap[id].count) * 10) / 10
  })

  return (
    <TherapistDirectory
      therapists={therapists || []}
      ratingMap={ratingMap}
      profile={profile}
      user={user}
    />
  )
}
