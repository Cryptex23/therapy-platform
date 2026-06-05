'use client'
import { useState, useMemo } from 'react'
import Link from 'next/link'
import NavBar from '@/components/NavBar'

const THERAPY_TYPES = [
  'CBT', 'Psychodynamic', 'Person-centred', 'ACT', 'DBT', 'EMDR',
  'Family therapy', 'Couples therapy', 'Trauma-informed', 'Mindfulness-based',
  'Art therapy', 'Integrative', 'Humanistic',
]

export default function TherapistDirectory({
  therapists,
  ratingMap,
  profile,
  user,
}: any) {
  const [search, setSearch] = useState('')
  const [selectedType, setSelectedType] = useState('')
  const [selectedLanguage, setSelectedLanguage] = useState('')
  const [selectedFormat, setSelectedFormat] = useState('')
  const [maxPrice, setMaxPrice] = useState('')
  const [minExperience, setMinExperience] = useState('')
  const [showFilters, setShowFilters] = useState(false)

  // Get all unique languages from therapists
  const allLanguages = useMemo(() => {
    const langs = new Set<string>()
    therapists.forEach((t: any) => {
      t.languages_spoken?.forEach((l: string) => langs.add(l))
    })
    return [...langs].sort()
  }, [therapists])

  const filtered = useMemo(() => {
    return therapists.filter((t: any) => {
      const name = t.profiles?.full_name?.toLowerCase() || ''
      const bio = t.bio?.toLowerCase() || ''
      const specs = t.specializations?.join(' ').toLowerCase() || ''
      const qualifications = t.qualifications?.join(' ').toLowerCase() || ''
      const city = t.location_city?.toLowerCase() || ''
      const country = t.location_country?.toLowerCase() || ''
      const searchLower = search.toLowerCase()

      // Search filter — name, bio, specializations, qualifications, location
      if (search && !name.includes(searchLower) &&
          !bio.includes(searchLower) &&
          !specs.includes(searchLower) &&
          !qualifications.includes(searchLower) &&
          !city.includes(searchLower) &&
          !country.includes(searchLower)) {
        return false
      }

      // Therapy type filter
      if (selectedType && !t.therapy_types?.some((type: string) =>
        type.toLowerCase().includes(selectedType.toLowerCase())
      )) return false

      // Language filter
      if (selectedLanguage && !t.languages_spoken?.includes(selectedLanguage)) return false

      // Session format filter
      if (selectedFormat === 'online' && !t.offers_online) return false
      if (selectedFormat === 'in_person' && !t.offers_in_person) return false

      // Price filter
      if (maxPrice && t.hourly_rate > parseFloat(maxPrice)) return false

      // Experience filter
      if (minExperience && (t.years_experience || 0) < parseInt(minExperience)) return false

      return true
    })
  }, [therapists, search, selectedType, selectedLanguage, selectedFormat, maxPrice, minExperience])

  const hasFilters = selectedType || selectedLanguage || selectedFormat || maxPrice || minExperience

  return (
    <main className="min-h-screen bg-gray-50">
      <NavBar
        role={profile?.role || 'client'}
        fullName=""
        avatarUrl={undefined}
      />

      <div className="max-w-5xl mx-auto px-8 py-10">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-800 mb-2">Find a therapist</h1>
          <p className="text-gray-500">
            {filtered.length} therapist{filtered.length !== 1 ? 's' : ''} available
            {user && (
              <Link href="/therapists/matched"
                className="ml-3 text-sm text-teal-600 hover:underline font-medium">
                ✨ See your AI-matched therapists →
              </Link>
            )}
          </p>
        </div>

        {/* Search bar */}
        <div className="bg-white rounded-xl shadow-sm p-4 mb-4">
          <div className="flex gap-3">
            <div className="flex-1 relative">
              <span className="absolute left-3 top-2.5 text-gray-400 text-sm">🔍</span>
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search by name, specialisation, location, or keyword..."
                className="w-full pl-8 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`px-4 py-2 rounded-lg text-sm font-medium border transition ${
                showFilters || hasFilters
                  ? 'bg-teal-600 text-white border-teal-600'
                  : 'border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}>
              Filters {hasFilters && `(${[selectedType, selectedLanguage, selectedFormat, maxPrice, minExperience].filter(Boolean).length})`}
            </button>
          </div>

          {/* Filters panel */}
          {showFilters && (
            <div className="mt-4 pt-4 border-t border-gray-100 grid grid-cols-2 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">
                  Therapy type
                </label>
                <select value={selectedType} onChange={e => setSelectedType(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500">
                  <option value="">Any type</option>
                  {THERAPY_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">
                  Language
                </label>
                <select value={selectedLanguage} onChange={e => setSelectedLanguage(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500">
                  <option value="">Any language</option>
                  {allLanguages.map((l: string) => <option key={l} value={l}>{l}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">
                  Session format
                </label>
                <select value={selectedFormat} onChange={e => setSelectedFormat(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500">
                  <option value="">Any format</option>
                  <option value="online">Online only</option>
                  <option value="in_person">In person only</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">
                  Max price (£/session)
                </label>
                <input type="number" value={maxPrice}
                  onChange={e => setMaxPrice(e.target.value)}
                  placeholder="e.g. 100"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">
                  Min years experience
                </label>
                <input type="number" value={minExperience}
                  onChange={e => setMinExperience(e.target.value)}
                  placeholder="e.g. 5"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
              </div>

              <div className="flex items-end">
                <button
                  onClick={() => {
                    setSelectedType('')
                    setSelectedLanguage('')
                    setSelectedFormat('')
                    setMaxPrice('')
                    setMinExperience('')
                  }}
                  className="w-full border border-gray-200 py-2 rounded-lg text-sm text-gray-500 hover:bg-gray-50 transition">
                  Clear filters
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Results */}
        {filtered.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-xl shadow-sm">
            <p className="text-gray-400 text-lg mb-2">No therapists found</p>
            <p className="text-gray-400 text-sm">Try adjusting your search or filters</p>
            <button onClick={() => { setSearch(''); setSelectedType(''); setSelectedLanguage(''); setSelectedFormat(''); setMaxPrice(''); setMinExperience('') }}
              className="mt-4 text-sm text-teal-600 hover:underline">
              Clear all filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filtered.map((t: any) => {
              const rating = ratingMap[t.id]
              return (
                <div key={t.id} className="bg-white rounded-xl p-5 shadow-sm hover:shadow-md transition">
                  <div className="flex items-start gap-4 mb-3">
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
                      <h3 className="font-semibold text-gray-800">{t.profiles?.full_name}</h3>
                      {(t.location_city || t.location_country) && (
                        <p className="text-xs text-gray-400">
                          📍 {[t.location_city, t.location_country].filter(Boolean).join(', ')}
                        </p>
                      )}
                      {rating && (
                        <div className="flex items-center gap-1 mt-0.5">
                          {Array.from({ length: 5 }, (_, i) => (
                            <span key={i} className={i < Math.floor(rating.avg)
                              ? 'text-amber-400 text-xs' : 'text-gray-200 text-xs'}>★</span>
                          ))}
                          <span className="text-xs text-gray-400 ml-1">
                            {rating.avg} ({rating.count})
                          </span>
                        </div>
                      )}
                    </div>
                    {t.hourly_rate && (
                      <div className="text-right shrink-0">
                        <p className="font-semibold text-teal-600">£{t.hourly_rate}</p>
                        <p className="text-xs text-gray-400">per session</p>
                      </div>
                    )}
                  </div>

                  {t.bio && (
                    <p className="text-sm text-gray-600 mb-3 line-clamp-2">{t.bio}</p>
                  )}

                  <div className="flex flex-wrap gap-1.5 mb-3">
                    {t.therapy_types?.slice(0, 3).map((type: string) => (
                      <span key={type}
                        className="text-xs bg-teal-50 text-teal-700 px-2 py-0.5 rounded-full">
                        {type}
                      </span>
                    ))}
                    {t.years_experience && (
                      <span className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full">
                        {t.years_experience}y exp
                      </span>
                    )}
                    {t.offers_online && (
                      <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                        🎥 Online
                      </span>
                    )}
                    {t.offers_in_person && (
                      <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                        🏢 In person
                      </span>
                    )}
                  </div>

                  {t.qualifications?.length > 0 && (
                    <p className="text-xs text-gray-400 mb-3">
                      {t.qualifications.slice(0, 2).join(' · ')}
                      {t.qualifications.length > 2 && ` · +${t.qualifications.length - 2} more`}
                    </p>
                  )}

                  <div className="flex gap-2">
                    <Link href={`/therapists/${t.id}`}
                      className="flex-1 bg-teal-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-teal-700 transition text-center">
                      Book session
                    </Link>
                    <Link href={`/therapists/${t.id}/reviews`}
                      className="border border-gray-200 px-3 py-2 rounded-lg text-sm text-gray-600 hover:bg-gray-50 transition">
                      Reviews
                    </Link>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </main>
  )
}
