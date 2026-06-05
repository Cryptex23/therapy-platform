import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import NavBar from '@/components/NavBar'

export default async function TherapistsPage({
  searchParams,
}: {
  searchParams?: { q?: string }
}) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('role, full_name, avatar_url')
    .eq('id', user.id)
    .single()

  const searchQuery = searchParams?.q?.trim().toLowerCase() || ''

  // 1. Base query (ONLY public therapists initially)
  let baseQuery = supabase
    .from('therapists')
    .select(`
      *,
      profiles (
        id,
        full_name,
        email,
        avatar_url
      )
    `)
    .eq('status', 'approved')
    .eq('is_accepting_clients', true)

  // IMPORTANT:
  // Only hide in browsing mode
  if (!searchQuery) {
    baseQuery = baseQuery.eq('is_hidden', false)
  }

  const { data: therapistsData } = await baseQuery
  const therapists = therapistsData ?? []

  // 2. Apply search logic
  let filteredTherapists = therapists

if (searchQuery) {
  filteredTherapists = (therapists ?? []).filter(t => {
      const fullName = (t.profiles?.full_name || '').toLowerCase()
      const therapistId = (t.id || '').toLowerCase()

      const isExactName = fullName === searchQuery
      const isExactId = therapistId === searchQuery

      const isPartialMatch =
        fullName.includes(searchQuery) ||
        therapistId.includes(searchQuery)

      // PUBLIC therapist → normal search
      if (!t.is_hidden) {
        return isPartialMatch
      }

      // HIDDEN therapist → ONLY exact match allowed
      return isExactName || isExactId
    })
  }

  // 3. Ratings (basic version — you can optimize later)
const { data: reviewsData } = await supabase
  .from('reviews')
  .select('therapist_id, rating')
  .eq('status', 'approved')

const reviews = reviewsData ?? []
const ratingMap: Record<string, { avg: number; count: number }> = {}

reviews.forEach(r => {
  if (!ratingMap[r.therapist_id]) {
    ratingMap[r.therapist_id] = { avg: 0, count: 0 }
  }
  ratingMap[r.therapist_id].count++
  ratingMap[r.therapist_id].avg += r.rating
})

Object.keys(ratingMap).forEach(id => {
  const r = ratingMap[id]
  r.avg = Math.round((r.avg / r.count) * 10) / 10
})
  const role = profile?.role || 'client'

  return (
    <main className="min-h-screen bg-gray-50">
      <NavBar
        role={role as any}
        fullName={profile?.full_name || ''}
        avatarUrl={profile?.avatar_url}
      />

      <div className="max-w-4xl mx-auto px-8 py-10">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">
          Find a therapist
        </h2>

        <form className="mb-8">
          <input
            type="text"
            name="q"
            defaultValue={searchQuery}
            placeholder="Search therapist by name or ID..."
            className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm"
          />
        </form>

        {filteredTherapists.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredTherapists.map(t => {
              const rating = ratingMap[t.id]

              return (
                <div key={t.id} className="bg-white p-6 rounded-xl shadow-sm">
                  <h3 className="font-semibold text-lg">
                    {t.profiles?.full_name}
                  </h3>

                  {t.is_hidden && (
                    <span className="text-xs text-gray-400">
                      Hidden profile (exact match only)
                    </span>
                  )}

                  <Link
                    href={`/therapists/${t.id}`}
                    className="text-teal-600 text-sm"
                  >
                    View profile
                  </Link>
                </div>
              )
            })}
          </div>
        ) : (
          <p className="text-gray-400">No therapists found</p>
        )}
      </div>
    </main>
  )
}