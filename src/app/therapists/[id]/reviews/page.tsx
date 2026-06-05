import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import NavBar from '@/components/NavBar'

export default async function TherapistReviewsPage({
  params
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles').select('role, full_name, avatar_url').eq('id', user.id).single()

  const { data: therapist } = await supabase
    .from('therapists')
    .select('*, profiles(full_name, avatar_url)')
    .eq('id', id)
    .single()

  if (!therapist) redirect('/therapists')

  const { data: reviews } = await supabase
    .from('reviews')
    .select('rating, content, created_at')
    .eq('therapist_id', id)
    .eq('status', 'approved')
    .order('created_at', { ascending: false })

  const avgRating = reviews && reviews.length > 0
    ? Math.round((reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length) * 10) / 10
    : null

  const renderStars = (rating: number) =>
    Array.from({ length: 5 }, (_, i) => {
      const filled = i < Math.floor(rating)
      const half = !filled && i < rating
      return (
        <span key={i}
          className={filled ? 'text-amber-400' : half ? 'text-amber-300' : 'text-gray-200'}>
          ★
        </span>
      )
    })

  return (
    <main className="min-h-screen bg-gray-50">
      <NavBar role={profile?.role as any} fullName={profile?.full_name || ''} avatarUrl={profile?.avatar_url} />

      <div className="max-w-2xl mx-auto px-8 py-10">
        <Link href="/therapists" className="text-sm text-gray-500 hover:text-teal-600 mb-6 block">
          ← Back to therapists
        </Link>

        <div className="bg-white rounded-xl p-6 shadow-sm mb-6">
          <h2 className="text-xl font-bold text-gray-800 mb-1">
            Reviews for {(therapist.profiles as any)?.full_name}
          </h2>
          {avgRating ? (
            <div className="flex items-center gap-2 mt-2">
              <div className="flex">{renderStars(avgRating)}</div>
              <span className="text-lg font-bold text-gray-800">{avgRating}/5</span>
              <span className="text-sm text-gray-400">
                ({reviews?.length} {reviews?.length === 1 ? 'review' : 'reviews'})
              </span>
            </div>
          ) : (
            <p className="text-gray-400 text-sm mt-1">No reviews yet</p>
          )}
        </div>

        {/* Privacy notice for readers */}
        <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 mb-6">
          <p className="text-xs text-gray-500">
            All reviews are verified by our team before publication.
            Reviewer names are kept private to protect client confidentiality.
          </p>
        </div>

        <div className="space-y-4">
          {reviews && reviews.length > 0 ? (
            reviews.map((r, i) => (
              <div key={i} className="bg-white rounded-xl p-5 shadow-sm">
                <div className="flex items-center gap-2 mb-2">
                  <div className="flex">{renderStars(r.rating)}</div>
                  <span className="text-sm font-medium text-gray-700">{r.rating}/5</span>
                </div>
                {r.content && (
                  <p className="text-sm text-gray-600 italic mb-3">"{r.content}"</p>
                )}
                <p className="text-xs text-gray-400">
                  Review left by a client — name kept private for confidentiality ·{' '}
                  {new Date(r.created_at).toLocaleDateString('en-GB', {
                    day: 'numeric', month: 'long', year: 'numeric'
                  })}
                </p>
              </div>
            ))
          ) : (
            <div className="text-center py-12 text-gray-400 bg-white rounded-xl shadow-sm">
              No reviews yet for this therapist
            </div>
          )}
        </div>
      </div>
    </main>
  )
}