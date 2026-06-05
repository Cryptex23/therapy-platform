import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import MatchedTherapists from '@/components/MatchedTherapists'

export default async function MatchedTherapistsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles').select('*').eq('id', user.id).single()
  if (profile?.role !== 'client') redirect('/dashboard')

  const { data: intake } = await supabase
    .from('intake_forms').select('*').eq('client_id', user.id).single()

  if (!intake?.completed_at) redirect('/client/intake')

  const { data: therapists } = await supabase
    .from('therapists')
    .select(`*, profiles(id, full_name, email, avatar_url)`)
    .eq('status', 'approved')
    .eq('is_accepting_clients', true)

  const { data: weights } = await supabase
    .from('matching_weights').select('*').limit(1).single()

  const { data: reviews } = await supabase
    .from('reviews').select('therapist_id, rating').eq('status', 'approved')

  const ratingMap: Record<string, { avg: number, count: number }> = {}
  reviews?.forEach(r => {
    if (!ratingMap[r.therapist_id]) ratingMap[r.therapist_id] = { avg: 0, count: 0 }
    ratingMap[r.therapist_id].count++
    ratingMap[r.therapist_id].avg += r.rating
  })
  Object.keys(ratingMap).forEach(id => {
    ratingMap[id].avg = Math.round((ratingMap[id].avg / ratingMap[id].count) * 10) / 10
  })

  return (
    <MatchedTherapists
      profile={profile}
      intake={intake}
      therapists={therapists || []}
      weights={weights}
      ratingMap={ratingMap}
    />
  )
}