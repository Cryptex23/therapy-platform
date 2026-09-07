'use client'
import { useState, useMemo, useEffect, useRef } from 'react'
import Link from 'next/link'
import NavBar from '@/components/NavBar'

const THERAPY_TYPES = [
  'CBT', 'Psychodynamic', 'Person-centred', 'ACT', 'DBT', 'EMDR',
  'Family therapy', 'Couples therapy', 'Trauma-informed', 'Mindfulness-based',
  'Art therapy', 'Integrative', 'Humanistic', 'Gestalt', 'Solution-focused',
]

const QUICK_SEARCHES = [
  { label: '😔 Anxiety', query: 'anxiety' },
  { label: '💔 Depression', query: 'depression' },
  { label: '😢 Grief', query: 'grief bereavement' },
  { label: '💑 Relationships', query: 'relationship couples' },
  { label: '😱 Trauma', query: 'trauma PTSD' },
  { label: '🌙 Sleep', query: 'sleep insomnia' },
  { label: '💼 Work stress', query: 'work stress burnout' },
  { label: '🌈 LGBTQ+', query: 'LGBTQ gender identity' },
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
  const [isListening, setIsListening] = useState(false)
  const [speechSupported, setSpeechSupported] = useState(false)
  const recognitionRef = useRef<any>(null)

  useEffect(() => {
    // Check if Web Speech API is supported
    if (typeof window !== 'undefined' && ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window)) {
      setSpeechSupported(true)
    }
  }, [])

  const startListening = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    if (!SpeechRecognition) return

    const recognition = new SpeechRecognition()
    recognition.continuous = false
    recognition.interimResults = true
    recognition.lang = 'en-GB'

    recognition.onstart = () => setIsListening(true)

    recognition.onresult = (event: any) => {
      const transcript = Array.from(event.results)
        .map((result: any) => result[0].transcript)
        .join('')
      setSearch(transcript)
    }

    recognition.onerror = () => {
      setIsListening(false)
    }

    recognition.onend = () => {
      setIsListening(false)
    }

    recognitionRef.current = recognition
    recognition.start()
  }

  const stopListening = () => {
    recognitionRef.current?.stop()
    setIsListening(false)
  }

  // Get all unique languages
  const allLanguages = useMemo(() => {
    const langs = new Set<string>()
    therapists.forEach((t: any) => {
      t.languages_spoken?.forEach((l: string) => langs.add(l))
    })
    return [...langs].sort()
  }, [therapists])

  const filtered = useMemo(() => {
    return therapists.filter((t: any) => {
      const name = t.full_name?.toLowerCase() || ''
      const bio = t.bio?.toLowerCase() || ''
      const specs = (t.specializations || []).join(' ').toLowerCase()
      const qualifications = (t.qualifications || []).join(' ').toLowerCase()
      const therapyTypes = (t.therapy_types || []).join(' ').toLowerCase()
      const city = t.location_city?.toLowerCase() || ''
      const country = t.location_country?.toLowerCase() || ''
      const languages = (t.languages_spoken || []).join(' ').toLowerCase()

      // Hidden therapists only show on exact full name match
      if (t.is_hidden) {
        return search.trim().toLowerCase() === name
      }

      // Not accepting clients
      if (!t.is_accepting_clients && !search.trim()) return false

      // Keyword search — searches across ALL fields
      if (search.trim()) {
        const searchTerms = search.toLowerCase().trim().split(/\s+/)
        const fullText = [name, bio, specs, qualifications, therapyTypes, city, country, languages].join(' ')
        const allTermsMatch = searchTerms.every(term => fullText.includes(term))
        if (!allTermsMatch) return false
      }

      // Therapy type filter
      if (selectedType && !therapyTypes.includes(selectedType.toLowerCase())) return false

      // Language filter
      if (selectedLanguage && !languages.includes(selectedLanguage.toLowerCase())) return false

      // Format filter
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

  const clearAll = () => {
    setSearch('')
    setSelectedType('')
    setSelectedLanguage('')
    setSelectedFormat('')
    setMaxPrice('')
    setMinExperience('')
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <NavBar
        role={profile?.role || 'client'}
        fullName={profile?.full_name || ''}
        avatarUrl={profile?.avatar_url}
      />

      <div className="max-w-5xl mx-auto px-4 md:px-8 py-10">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-800 mb-1">Find a therapist</h1>
          <p className="text-gray-500 text-sm">
            {filtered.length} therapist{filtered.length !== 1 ? 's' : ''} available
            {user && (
              <Link href="/therapists/matched"
                className="ml-3 text-teal-600 hover:underline font-medium">
                ✨ See your AI matches →
              </Link>
            )}
          </p>
        </div>

        {/* Search bar */}
        <div className="bg-white rounded-xl shadow-sm p-4 mb-4">
          <div className="flex gap-2 mb-3">
            <div className="flex-1 relative">
              <span className="absolute left-3 top-2.5 text-gray-400">🔍</span>
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search by name, concern, specialisation, location..."
                className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
              {search && (
                <button onClick={() => setSearch('')}
                  className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600">
                  ✕
                </button>
              )}
            </div>

            {/* Speech button */}
            {speechSupported && (
              <button
                onClick={isListening ? stopListening : startListening}
                className={`px-4 py-2.5 rounded-lg border text-sm font-medium transition ${
                  isListening
                    ? 'bg-red-500 text-white border-red-500 animate-pulse'
                    : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                }`}
                title={isListening ? 'Stop listening' : 'Search by voice'}>
                {isListening ? '🔴 Listening...' : '🎤'}
              </button>
            )}

            {/* Filters button */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`px-4 py-2.5 rounded-lg text-sm font-medium border transition ${
                showFilters || hasFilters
                  ? 'bg-teal-600 text-white border-teal-600'
                  : 'border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}>
              ⚙ Filters{hasFilters && (
                <span className="ml-1.5 bg-white text-teal-600 text-xs px-1.5 py-0.5 rounded-full">
                  {[selectedType, selectedLanguage, selectedFormat, maxPrice, minExperience].filter(Boolean).length}
                </span>
              )}
            </button>
          </div>

          {/* Voice instructions */}
          {isListening && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-3 text-sm text-red-700 text-center">
              🎤 Speak now... e.g. "therapist for anxiety in London" or "CBT therapist who speaks Hindi"
            </div>
          )}

          {/* Quick search chips */}
          <div className="flex flex-wrap gap-2 mb-1">
            {QUICK_SEARCHES.map(q => (
              <button
                key={q.query}
                onClick={() => setSearch(q.query)}
                className={`text-xs px-3 py-1.5 rounded-full border transition ${
                  search === q.query
                    ? 'bg-teal-600 text-white border-teal-600'
                    : 'border-gray-200 text-gray-600 hover:border-teal-400 hover:text-teal-600'
                }`}>
                {q.label}
              </button>
            ))}
            {(search || hasFilters) && (
              <button onClick={clearAll}
                className="text-xs px-3 py-1.5 rounded-full border border-red-200 text-red-500 hover:bg-red-50 transition">
                ✕ Clear all
              </button>
            )}
          </div>

          {/* Filters panel */}
          {showFilters && (
            <div className="mt-3 pt-3 border-t border-gray-100 grid grid-cols-2 md:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Therapy type</label>
                <select value={selectedType} onChange={e => setSelectedType(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500">
                  <option value="">Any type</option>
                  {THERAPY_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Language</label>
                <select value={selectedLanguage} onChange={e => setSelectedLanguage(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500">
                  <option value="">Any language</option>
                  {allLanguages.map((l: string) => <option key={l} value={l}>{l}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Format</label>
                <select value={selectedFormat} onChange={e => setSelectedFormat(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500">
                  <option value="">Any format</option>
                  <option value="online">Online only</option>
                  <option value="in_person">In person only</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Max price (£/session)</label>
                <input type="number" value={maxPrice}
                  onChange={e => setMaxPrice(e.target.value)}
                  placeholder="e.g. 80"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Min years experience</label>
                <input type="number" value={minExperience}
                  onChange={e => setMinExperience(e.target.value)}
                  placeholder="e.g. 5"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
              </div>
              <div className="flex items-end">
                <button onClick={() => {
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

        {/* Search result summary */}
        {(search || hasFilters) && (
          <div className="mb-4 text-sm text-gray-500">
            {filtered.length === 0
              ? 'No therapists match your search'
              : `Showing ${filtered.length} therapist${filtered.length !== 1 ? 's' : ''} matching "${search || 'your filters'}"`}
          </div>
        )}

        {/* Results */}
        {filtered.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-xl shadow-sm">
            <p className="text-4xl mb-4">🔍</p>
            <p className="text-gray-500 text-lg mb-2">No therapists found</p>
            <p className="text-gray-400 text-sm mb-4">
              Try different keywords, remove some filters, or search by a different concern
            </p>
            <button onClick={clearAll}
              className="text-sm text-teal-600 hover:underline">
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
                    {t.avatar_url ? (
                      <img src={t.profiles.avatar_url} alt=""
                        className="w-14 h-14 rounded-full object-cover border border-gray-100 shrink-0" />
                    ) : (
                      <div className="w-14 h-14 rounded-full bg-teal-100 flex items-center justify-center shrink-0">
                        <span className="text-xl text-teal-600 font-semibold">
                          {t.full_name?.[0] || '?'}
                        </span>
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-gray-800">{t.full_name}</h3>
                      {(t.location_city || t.location_country) && (
                        <p className="text-xs text-gray-400">
                          📍 {[t.location_city, t.location_country].filter(Boolean).join(', ')}
                        </p>
                      )}
                      {rating && (
                        <div className="flex items-center gap-1 mt-0.5">
                          {Array.from({ length: 5 }, (_, i) => (
                            <span key={i} className={
                              i < Math.floor(rating.avg) ? 'text-amber-400 text-xs' : 'text-gray-200 text-xs'
                            }>★</span>
                          ))}
                          <span className="text-xs text-gray-400 ml-1">
                            {rating.avg} ({rating.count} reviews)
                          </span>
                        </div>
                      )}
                    </div>
                    <div className="text-right shrink-0">
                      {t.hourly_rate ? (
                        <>
                          <p className="font-semibold text-teal-600">£{t.hourly_rate}</p>
                          <p className="text-xs text-gray-400">per session</p>
                        </>
                      ) : (
                        <p className="text-xs text-gray-400">Rate on request</p>
                      )}
                    </div>
                  </div>

                  {t.bio && (
                    <p className="text-sm text-gray-600 mb-3 line-clamp-2 leading-relaxed">
                      {t.bio}
                    </p>
                  )}

                  <div className="flex flex-wrap gap-1.5 mb-3">
                    {(t.therapy_types || []).slice(0, 3).map((type: string) => (
                      <span key={type}
                        className="text-xs bg-teal-50 text-teal-700 px-2 py-0.5 rounded-full">
                        {type}
                      </span>
                    ))}
                    {(t.therapy_types || []).length > 3 && (
                      <span className="text-xs text-gray-400 px-1">
                        +{t.therapy_types.length - 3} more
                      </span>
                    )}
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

                  {(t.languages_spoken || []).length > 0 && (
                    <p className="text-xs text-gray-400 mb-3">
                      🗣 {t.languages_spoken.join(', ')}
                    </p>
                  )}

                  {(t.qualifications || []).length > 0 && (
                    <p className="text-xs text-gray-400 mb-3">
                      {t.qualifications.slice(0, 2).join(' · ')}
                      {t.qualifications.length > 2 && ` · +${t.qualifications.length - 2} more`}
                    </p>
                  )}

                  <div className="flex gap-2 mt-2">
                    <Link href={`/therapists/${t.id}`}
                      className="flex-1 bg-teal-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-teal-700 transition text-center">
                      View & book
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
