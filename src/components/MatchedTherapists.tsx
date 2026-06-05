'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import NavBar from '@/components/NavBar'

function scoreTherapist(therapist: any, intake: any, weights: any): number {
  let score = 0

  if (!weights) return 0

  // Therapy type match
  if (intake.preferred_therapy_types?.length > 0 && therapist.therapy_types?.length > 0) {
    const matches = intake.preferred_therapy_types.filter((t: string) =>
      therapist.therapy_types.includes(t)
    ).length
    if (matches > 0) score += weights.therapy_type_match * (matches / intake.preferred_therapy_types.length)
  }

  // Language match
  if (intake.preferred_language && therapist.languages_spoken?.includes(intake.preferred_language)) {
    score += weights.language_match
  }

  // Session format match
  if (intake.preferred_session_type === 'online' && therapist.offers_online) score += weights.session_format_match
  if (intake.preferred_session_type === 'in_person' && therapist.offers_in_person) score += weights.session_format_match
  if (intake.preferred_session_type === 'no_preference') score += weights.session_format_match * 0.5

  // Specialization match — keyword matching
  if (intake.presenting_issues && therapist.specializations?.length > 0) {
    const issueWords = intake.presenting_issues.toLowerCase().split(/\s+/)
    const specWords = therapist.specializations.join(' ').toLowerCase().split(/\s+/)
    const matches = issueWords.filter((w: string) => specWords.some((s: string) => s.includes(w) || w.includes(s))).length
    if (matches > 0) score += Math.min(weights.specialization_match, matches * 5)
  }

  // Years of experience
  if (therapist.years_experience) {
    score += Math.min(weights.years_experience_match, therapist.years_experience * 1.5)
  }

  // Qualifications
  if (therapist.qualifications?.length > 0) {
    score += Math.min(weights.qualification_match, therapist.qualifications.length * 5)
  }

  return Math.round(score)
}

export default function MatchedTherapists({
  profile, intake, therapists, weights, ratingMap
}: {
  profile: any
  intake: any
  therapists: any[]
  weights: any
  ratingMap: Record<string, { avg: number, count: number }>
}) {
  const [showAll, setShowAll] = useState(false)

  const scored = therapists
    .map(t => ({ ...t, score: scoreTherapist(t, intake, weights) }))
    .sort((a, b) => b.score - a.score)

  const maxScore = scored[0]?.score || 1
  const displayed = showAll ? scored : scored.slice(0, 5)

  return (
    <main className="min-h-screen bg-gray-50">
      <NavBar role="client" fullName={profile.full_name || profile.email} avatarUrl={profile.avatar_url} />

      <div className="max-w-4xl mx-auto px-8 py-10">
        <div className="flex justify-between items-start mb-8">
          <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-1">Your therapist matches</h2>
            <p className="text-gray-500 text-sm">
              Based on your intake form, here are the therapists best suited to you.
              You can also <Link href="/therapists" className="text-teal-600 hover:underline">browse all therapists</Link> manually.
            </p>
          </div>
          <Link href="/client/intake"
            className="text-sm border border-gray-200 px-4 py-2 rounded-lg hover:bg-gray-50 transition text-gray-500">
            Update intake form
          </Link>
        </div>

        <div className="space-y-4">
          {displayed.map((t, i) => {
            const rating = ratingMap[t.id]
            const matchPct = Math.round((t.score / maxScore) * 100)

            return (
              <div key={t.id} className="bg-white rounded-xl p-6 shadow-sm">
                <div className="flex items-start gap-4">
                  {t.profiles?.avatar_url ? (
                    <img src={t.profiles.avatar_url} alt=""
                      className="w-14 h-14 rounded-full object-cover border border-gray-200 shrink-0" />
                  ) : (
                    <div className="w-14 h-14 rounded-full bg-teal-100 flex items-center justify-center shrink-0">
                      <span className="text-xl text-teal-600">{t.profiles?.full_name?.[0] || '?'}</span>
                    </div>
                  )}

                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold text-gray-800">{t.profiles?.full_name}</h3>
                          {i === 0 && (
                            <span className="text-xs bg-teal-100 text-teal-700 px-2 py-0.5 rounded-full font-medium">
                              Best match
                            </span>
                          )}
                        </div>
                        {t.hourly_rate && (
                          <p className="text-sm text-teal-600">£{t.hourly_rate}/session</p>
                        )}
                      </div>

                      {/* Match score bar */}
                      <div className="text-right ml-4 shrink-0">
                        <p className="text-xs text-gray-400 mb-1">{matchPct}% match</p>
                        <div className="w-24 h-1.5 bg-gray-100 rounded-full">
                          <div
                            className="h-1.5 bg-teal-500 rounded-full"
                            style={{ width: `${matchPct}%` }} />
                        </div>
                      </div>
                    </div>

                    {/* Rating */}
                    {rating && (
                      <div className="flex items-center gap-1 mt-1">
                        {Array.from({ length: 5 }, (_, i) => (
                          <span key={i} className={i < Math.floor(rating.avg) ? 'text-amber-400 text-sm' : 'text-gray-200 text-sm'}>★</span>
                        ))}
                        <span className="text-xs text-gray-500 ml-1">{rating.avg}/5 ({rating.count})</span>
                      </div>
                    )}

                    {t.bio && <p className="text-sm text-gray-600 mt-2 line-clamp-2">{t.bio}</p>}

                    {/* Match reasons */}
                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {intake.preferred_therapy_types?.some((pt: string) => t.therapy_types?.includes(pt)) && (
                        <span className="text-xs bg-green-50 text-green-700 px-2 py-0.5 rounded-full">
                          Offers your preferred therapy
                        </span>
                      )}
                      {intake.preferred_language && t.languages_spoken?.includes(intake.preferred_language) && (
                        <span className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full">
                          Speaks {intake.preferred_language}
                        </span>
                      )}
                      {intake.preferred_session_type === 'online' && t.offers_online && (
                        <span className="text-xs bg-purple-50 text-purple-700 px-2 py-0.5 rounded-full">
                          Offers online sessions
                        </span>
                      )}
                      {t.years_experience > 5 && (
                        <span className="text-xs bg-amber-50 text-amber-700 px-2 py-0.5 rounded-full">
                          {t.years_experience}+ years experience
                        </span>
                      )}
                    </div>

                    <div className="flex gap-2 mt-4">
                      <Link href={`/therapists/${t.profiles?.id}`}
                        className="text-sm bg-teal-600 text-white px-4 py-2 rounded-lg hover:bg-teal-700 transition">
                        Book a session
                      </Link>
                      <Link href={`/therapists/${t.profiles?.id}/reviews`}
                        className="text-sm border border-gray-200 px-4 py-2 rounded-lg hover:bg-gray-50 transition text-gray-600">
                        View reviews
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {scored.length > 5 && (
          <button onClick={() => setShowAll(!showAll)}
            className="mt-6 w-full border border-gray-200 py-3 rounded-xl text-sm text-gray-500 hover:bg-gray-50 transition">
            {showAll ? 'Show fewer' : `Show all ${scored.length} therapists`}
          </button>
        )}
      </div>
    </main>
  )
}