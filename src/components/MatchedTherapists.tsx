'use client'
import { useState } from 'react'
import Link from 'next/link'
import NavBar from '@/components/NavBar'

// Minimum score threshold — therapists below this are not shown
// Expressed as a fraction of max possible raw score
const MIN_SCORE_THRESHOLD = 0.2

function scoreTherapist(therapist: any, intake: any, weights: any): number {
  let score = 0
  if (!weights) return 0

  // Therapy type match — partial credit for partial overlap
  if (intake.preferred_therapy_types?.length > 0) {
    if (therapist.therapy_types?.length > 0) {
      const matches = intake.preferred_therapy_types.filter((t: string) =>
        therapist.therapy_types.includes(t)
      ).length
      score += weights.therapy_type_match * (matches / intake.preferred_therapy_types.length)
    }
    // If therapist has no therapy types listed — score 0 for this field
    // (absence of data is treated as unknown, not a match)
  }

  // Language match — only score positively if client specified a language
  // and therapist lists it. No preference = neutral (don't penalise)
  if (intake.preferred_language) {
    if (therapist.languages_spoken?.includes(intake.preferred_language)) {
      score += weights.language_match
    }
    // Language specified but therapist doesn't list it = 0, not negative
    // because therapist may speak it but not have listed it
  }

  // Session format match
  if (intake.preferred_session_type === 'online') {
    if (therapist.offers_online) score += weights.session_format_match
    // Online required but therapist only does in-person = 0
  } else if (intake.preferred_session_type === 'in_person') {
    if (therapist.offers_in_person) score += weights.session_format_match
  } else {
    // No preference or 'both' — give half credit regardless
    score += weights.session_format_match * 0.5
  }

  // Specialisation match — keyword overlap with presenting issues
  if (intake.presenting_issues && therapist.specializations?.length > 0) {
    const issueWords = intake.presenting_issues.toLowerCase().split(/\s+/)
    const specText = therapist.specializations.join(' ').toLowerCase()
    const matches = issueWords.filter((w: string) =>
      w.length > 3 && specText.includes(w)
    ).length
    if (matches > 0) score += Math.min(weights.specialization_match, matches * 5)
  }

  // Location match — check if client specified a location in intake
  // This field isn't in the standard intake but we check location_city
  if (intake.preferred_location && therapist.location_city) {
    const preferred = intake.preferred_location.toLowerCase()
    const therapistLocation = [
      therapist.location_city,
      therapist.location_country
    ].join(' ').toLowerCase()
    if (therapistLocation.includes(preferred) || preferred.includes(therapist.location_city.toLowerCase())) {
      score += (weights.location_match || 15)
    }
    // Location specified and doesn't match = 0
    // (we don't penalise because online sessions make location less relevant)
  }

  // Years of experience — more is better, up to the weight cap
  if (therapist.years_experience) {
    score += Math.min(weights.years_experience_match, therapist.years_experience * 1.5)
  }

  // Qualifications — having more qualifications is a positive signal
  if (therapist.qualifications?.length > 0) {
    score += Math.min(weights.qualification_match, therapist.qualifications.length * 5)
  }

  return Math.round(score)
}

export default function MatchedTherapists({
  profile,
  intake,
  therapists,
  weights,
  ratingMap,
}: {
  profile: any
  intake: any
  therapists: any[]
  weights: any
  ratingMap: Record<string, { avg: number; count: number }>
}) {
  const [showAll, setShowAll] = useState(false)

  // Score all therapists
  const allScored = therapists
    .map(t => ({ ...t, score: scoreTherapist(t, intake, weights) }))
    .sort((a, b) => b.score - a.score)

  // Calculate minimum score threshold
  //const maxPossibleScore = allScored[0]?.score || 1
  

  // Calculate theoretical max score so percentages are honest
  const maxPossibleScore = Object.values(weights || {}).reduce(
  (sum: number, w: any) => sum + (typeof w === 'number' ? w : 0), 0
  )

  const scored = allScored.filter(t => t.score >= maxPossibleScore * MIN_SCORE_THRESHOLD);


  //const minScore = maxPossibleScore * MIN_SCORE_THRESHOLD

  // Only show therapists above threshold
  //const scored = allScored.filter(t => t.score >= minScore)

  // The top score among qualifying therapists (for relative % display)
  const topScore = scored[0]?.score || 1

  const displayed = showAll ? scored : scored.slice(0, 5)

  // Reasons why each therapist matches
  const getMatchReasons = (t: any) => {
    const reasons: { label: string; color: string }[] = []

    if (intake.preferred_therapy_types?.some((pt: string) => t.therapy_types?.includes(pt))) {
      reasons.push({ label: 'Offers your preferred therapy', color: 'bg-green-50 text-green-700' })
    }
    if (intake.preferred_language && t.languages_spoken?.includes(intake.preferred_language)) {
      reasons.push({ label: `Speaks ${intake.preferred_language}`, color: 'bg-blue-50 text-blue-700' })
    }
    if (intake.preferred_session_type === 'online' && t.offers_online) {
      reasons.push({ label: 'Offers online sessions', color: 'bg-purple-50 text-purple-700' })
    }
    if (intake.preferred_session_type === 'in_person' && t.offers_in_person) {
      reasons.push({ label: 'Offers in-person sessions', color: 'bg-purple-50 text-purple-700' })
    }
    if (t.years_experience > 5) {
      reasons.push({ label: `${t.years_experience}+ years experience`, color: 'bg-amber-50 text-amber-700' })
    }
    if (intake.presenting_issues && t.specializations?.length > 0) {
      const issueWords = intake.presenting_issues.toLowerCase().split(/\s+/)
      const specText = t.specializations.join(' ').toLowerCase()
      const hasMatch = issueWords.some((w: string) => w.length > 3 && specText.includes(w))
      if (hasMatch) {
        reasons.push({ label: 'Specialises in your concerns', color: 'bg-teal-50 text-teal-700' })
      }
    }
    return reasons
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <NavBar
        role="client"
        fullName={profile.full_name || profile.email}
        avatarUrl={profile.avatar_url}
      />

      <div className="max-w-4xl mx-auto px-8 py-10">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-1">Your top therapist matches</h2>
            <p className="text-gray-500 text-sm">
              Based on your intake form, here are therapists who may be a good fit.
              We recommend reading their full profiles and booking a consultation before deciding.
              <Link href="/therapists" className="text-teal-600 hover:underline">
                Browse all therapists
              </Link>
            </p>
          </div>
          <Link href="/client/intake"
            className="text-sm border border-gray-200 px-4 py-2 rounded-lg hover:bg-gray-50 transition text-gray-500">
            Update intake form
          </Link>
        </div>

        {/* How matching works — transparency note */}
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6 text-sm text-blue-700">
          <p className="font-medium mb-1">How matching works</p>
          <p className="text-xs text-blue-600">
            Therapists are ranked by how closely their therapy types, languages, session format,
            and specialisations match your intake form. Match % is relative to the best available
            match — it does not mean a perfect fit. Always read therapist profiles and book a
            consultation session before committing.
          </p>
        </div>

        {scored.length === 0 ? (
          <div className="bg-white rounded-xl p-10 shadow-sm text-center">
            <p className="text-4xl mb-4">🔍</p>
            <p className="text-gray-600 font-medium mb-2">No strong matches found yet</p>
            <p className="text-gray-400 text-sm mb-6">
              This is usually because no therapists have set up their profiles with therapy types,
              languages, or specialisations that match your preferences yet.
              Try browsing all therapists or updating your intake form.
            </p>
            <div className="flex gap-3 justify-center">
              <Link href="/therapists"
                className="bg-teal-600 text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-teal-700 transition">
                Browse all therapists
              </Link>
              <Link href="/client/intake"
                className="border border-gray-200 px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-gray-50 transition text-gray-600">
                Update intake form
              </Link>
            </div>
          </div>
        ) : (
          <>
            <p className="text-sm text-gray-500 mb-4">
              Showing your {scored.length} closest match{scored.length !== 1 ? 'es' : ''} — always read full profiles before booking
              {allScored.length > scored.length && (
                <span className="text-gray-400">
                  {' '}({allScored.length - scored.length} others scored too low to show)
                </span>
              )}
            </p>

            <div className="space-y-4">
              {displayed.map((t, i) => {
                // Fix: use t.id directly (therapists table id = profile id)
                // Fall back to t.profiles.id if somehow different
                const therapistId = t.id || t.profiles?.id
                const rating = ratingMap[therapistId]
                const matchLabel = (() => {
                const pct = t.score / maxPossibleScore * 100
                if (pct >= 60) return { text: 'Strong match', color: 'text-teal-600', bar: 'bg-teal-500', width: '85%' }
                if (pct >= 35) return { text: 'Good match', color: 'text-blue-600', bar: 'bg-blue-400', width: '60%' }
                return { text: 'Partial match', color: 'text-amber-600', bar: 'bg-amber-400', width: '35%' }
              })()
                const reasons = getMatchReasons(t)

                return (
                  <div key={therapistId}
                    className={`bg-white rounded-xl p-6 shadow-sm ${
                      i === 0 ? 'ring-2 ring-teal-200' : ''
                    }`}>
                    <div className="flex items-start gap-4">
                      {/* Avatar */}
                      {t.profiles?.avatar_url ? (
                        <img src={t.profiles.avatar_url} alt=""
                          className="w-14 h-14 rounded-full object-cover border border-gray-200 shrink-0" />
                      ) : (
                        <div className="w-14 h-14 rounded-full bg-teal-100 flex items-center justify-center shrink-0">
                          <span className="text-xl text-teal-600 font-semibold">
                            {t.profiles?.full_name?.[0] || '?'}
                          </span>
                        </div>
                      )}

                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-start">
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="font-semibold text-gray-800">
                                {t.profiles?.full_name || 'Therapist'}
                              </h3>
                              {i === 0 && (
                                <span className="text-xs bg-teal-100 text-teal-700 px-2 py-0.5 rounded-full font-medium">
                                  Top result
                                </span>
                              )}
                            </div>
                            {t.hourly_rate && (
                              <p className="text-sm text-teal-600">£{t.hourly_rate}/session</p>
                            )}
                            {(t.location_city || t.location_country) && (
                              <p className="text-xs text-gray-400">
                                📍 {[t.location_city, t.location_country].filter(Boolean).join(', ')}
                              </p>
                            )}
                          </div>

                          {/* Match label */}
                          <div className="text-right ml-4 shrink-0">
                            <p className={`text-sm font-semibold mb-1 ${matchLabel.color}`}>
                              {matchLabel.text}
                            </p>
                            <div className="w-24 h-2 bg-gray-100 rounded-full">
                              <div
                                className={`h-2 rounded-full transition-all ${matchLabel.bar}`}
                                style={{ width: matchLabel.width }}
                              />
                            </div>
                          </div>
                        </div>

                        {/* Rating */}
                        {rating && (
                          <div className="flex items-center gap-1 mt-1.5">
                            {Array.from({ length: 5 }, (_, i) => (
                              <span key={i} className={
                                i < Math.floor(rating.avg)
                                  ? 'text-amber-400 text-sm'
                                  : 'text-gray-200 text-sm'
                              }>★</span>
                            ))}
                            <span className="text-xs text-gray-500 ml-1">
                              {rating.avg}/5 ({rating.count} reviews)
                            </span>
                          </div>
                        )}

                        {/* Bio */}
                        {t.bio && (
                          <p className="text-sm text-gray-600 mt-2 line-clamp-2 leading-relaxed">
                            {t.bio}
                          </p>
                        )}

                        {/* Match reasons */}
                        {reasons.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 mt-3">
                            {reasons.map(r => (
                              <span key={r.label}
                                className={`text-xs px-2 py-0.5 rounded-full ${r.color}`}>
                                ✓ {r.label}
                              </span>
                            ))}
                          </div>
                        )}

                        {/* Action buttons */}
                        <div className="flex gap-2 mt-4">
                          <Link
                            href={`/therapists/${therapistId}`}
                            className="text-sm bg-teal-600 text-white px-4 py-2 rounded-lg hover:bg-teal-700 transition font-medium">
                            View profile & book
                          </Link>
                          <Link
                            href={`/therapists/${therapistId}/reviews`}
                            className="text-sm border border-gray-200 px-4 py-2 rounded-lg hover:bg-gray-50 transition text-gray-600">
                            Reviews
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
                {showAll ? 'Show fewer' : `Show all ${scored.length} matches`}
              </button>
            )}
          </>
        )}
      </div>
    </main>
  )
}
