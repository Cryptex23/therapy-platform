'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { COMMON_TIMEZONES } from '@/lib/timezone'
import AvatarUpload from '@/components/AvatarUpload'
import NavBar from '@/components/NavBar'
import DeleteAccountModal from '@/components/DeleteAccountModal'

const THERAPY_TYPES = [
  'CBT (Cognitive Behavioural Therapy)',
  'Psychodynamic',
  'Person-centred',
  'ACT (Acceptance & Commitment)',
  'DBT (Dialectical Behaviour)',
  'EMDR',
  'Family therapy',
  'Couples therapy',
  'Relationship therapy',
  'Child therapy',
  'Adolescent therapy',
  'Geriatric therapy',
  'Art therapy',
  'Music therapy',
  'Drama therapy',
  'Group therapy',
  'Trauma-informed',
  'Mindfulness-based',
  'Integrative',
  'Humanistic',
]

const LANGUAGES = [
  'English', 'Hindi', 'Urdu', 'Punjabi', 'Bengali', 'Gujarati',
  'Arabic', 'French', 'Spanish', 'Portuguese', 'German', 'Italian',
  'Polish', 'Romanian', 'Mandarin', 'Cantonese', 'Japanese', 'Korean',
  'Swahili', 'Yoruba', 'Igbo',
]

const INSURANCE_LINKS = [
  { label: 'Balens (UK)', url: 'https://www.balens.co.uk', flag: '🇬🇧' },
  { label: 'HCIS (UK)', url: 'https://www.hcis.co.uk', flag: '🇬🇧' },
  { label: 'Howden (UK/EU)', url: 'https://www.howdengroup.com', flag: '🇬🇧🇪🇺' },
  { label: 'CPH & Associates (USA)', url: 'https://www.cphins.com', flag: '🇺🇸' },
  { label: 'HPSO (USA)', url: 'https://www.hpso.com', flag: '🇺🇸' },
  { label: 'CM&F Group (USA)', url: 'https://www.cmfgroup.com', flag: '🇺🇸' },
  { label: 'AXA (Europe)', url: 'https://www.axa.com', flag: '🇪🇺' },
  { label: 'New India Assurance (India)', url: 'https://www.newindia.co.in', flag: '🇮🇳' },
  { label: 'United India Insurance (India)', url: 'https://www.uiic.co.in', flag: '🇮🇳' },
]

export default function TherapistProfileForm({
  profile,
  therapist,
  reviews = [],
}: {
  profile: any
  therapist: any
  reviews?: any[]
}) {
  const router = useRouter()
  const [fullName, setFullName] = useState(profile?.full_name || '')

  // ── All useState hooks must be here, inside the component ──
  const [showDeleteModal, setShowDeleteModal] = useState(false)

  // Basic profile state
  const [bio, setBio] = useState(therapist?.bio || '')
  const [hourlyRate, setHourlyRate] = useState(therapist?.hourly_rate || '')
  const [specializations, setSpecializations] = useState(therapist?.specializations?.join(', ') || '')
  const [timezone, setTimezone] = useState(therapist?.display_timezone || 'Europe/London')
  const [avatarUrl, setAvatarUrl] = useState(profile?.avatar_url || null)
  const [file, setFile] = useState<File | null>(null)

  // Extended profile state
  const [therapyTypes, setTherapyTypes] = useState<string[]>(therapist?.therapy_types || [])
  const [languages, setLanguages] = useState<string[]>(therapist?.languages_spoken || [])
  const [locationCity, setLocationCity] = useState(therapist?.location_city || '')
  const [locationCountry, setLocationCountry] = useState(therapist?.location_country || '')
  const [offersOnline, setOffersOnline] = useState(therapist?.offers_online ?? true)
  const [offersInPerson, setOffersInPerson] = useState(therapist?.offers_in_person ?? false)
  const [yearsExperience, setYearsExperience] = useState(therapist?.years_experience?.toString() || '')
  const [qualifications, setQualifications] = useState(therapist?.qualifications?.join(', ') || '')

  // Insurance state
  const [insuranceProvider, setInsuranceProvider] = useState(therapist?.insurance_provider || '')
  const [insuranceExpiry, setInsuranceExpiry] = useState(therapist?.insurance_expiry || '')
  const [insuranceFile, setInsuranceFile] = useState<File | null>(null)

  // UI state
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')

  const status = therapist?.status || 'pending'

  const statusInfo: Record<string, { label: string; color: string; message: string }> = {
    pending: {
      label: 'Pending review',
      color: 'bg-amber-100 text-amber-700',
      message: 'Your profile is under review. You will be notified once approved.',
    },
    approved: {
      label: 'Approved',
      color: 'bg-teal-100 text-teal-700',
      message: 'Your profile is live and visible to clients.',
    },
    rejected: {
      label: 'Rejected',
      color: 'bg-red-100 text-red-700',
      message: therapist?.rejection_reason
        ? `Your application was rejected: ${therapist.rejection_reason}`
        : 'Your application was rejected. Please update your credentials and resubmit.',
    },
  }

  const toggleTherapyType = (type: string) => {
    setTherapyTypes(prev =>
      prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]
    )
  }

  const toggleLanguage = (lang: string) => {
    setLanguages(prev =>
      prev.includes(lang) ? prev.filter(l => l !== lang) : [...prev, lang]
    )
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    const supabase = createClient()

    // Update full name in profiles table
    const { error: profileError } = await supabase
      .from('profiles')
      .update({ full_name: fullName })
      .eq('id', profile.id)

    if (profileError) {
      setError('Failed to save name: ' + profileError.message)
      setSaving(false)
      return
    }

    if (file) {
      const { error: uploadError } = await supabase.storage
        .from('credentials')
        .upload(`${profile.id}/credential`, file, { upsert: true })
      if (uploadError) {
        setError('Failed to upload credential file. Please try again.')
        setSaving(false)
        return
      }
    }

    if (insuranceFile) {
      await supabase.storage
        .from('credentials')
        .upload(`${profile.id}/insurance`, insuranceFile, { upsert: true })
    }

    const { error: updateError } = await supabase
      .from('therapists')
      .update({
        bio,
        hourly_rate: hourlyRate ? parseFloat(hourlyRate as string) : null,
        specializations: specializations.split(',').map((s: string) => s.trim()).filter(Boolean),
        status: status === 'rejected' ? 'pending' : status,
        display_timezone: timezone,
        therapy_types: therapyTypes,
        languages_spoken: languages,
        location_city: locationCity,
        location_country: locationCountry,
        offers_online: offersOnline,
        offers_in_person: offersInPerson,
        years_experience: yearsExperience ? parseInt(yearsExperience as string) : null,
        qualifications: qualifications.split(',').map((q: string) => q.trim()).filter(Boolean),
        insurance_provider: insuranceProvider,
        insurance_expiry: insuranceExpiry || null,
      })
      .eq('id', profile.id)

    if (updateError) {
      setError('Failed to save profile. Please try again.')
      setSaving(false)
      return
    }

    setSaved(true)
    setSaving(false)
    setTimeout(() => setSaved(false), 3000)
    router.refresh()
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <NavBar
        role="therapist"
        fullName={profile.full_name || profile.email}
        avatarUrl={profile.avatar_url}
      />

      {/* Delete account modal */}
      {showDeleteModal && (
        <DeleteAccountModal
          role="therapist"
          onClose={() => setShowDeleteModal(false)}
        />
      )}

      <div className="max-w-2xl mx-auto px-8 py-10">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-800">My profile</h2>
          <span className={`text-xs px-3 py-1.5 rounded-full font-medium ${statusInfo[status].color}`}>
            {statusInfo[status].label}
          </span>
        </div>

        <div className={`p-4 rounded-xl mb-6 ${statusInfo[status].color}`}>
          <p className="text-sm">{statusInfo[status].message}</p>
        </div>

        <form onSubmit={handleSave} className="space-y-6 bg-white rounded-xl p-6 shadow-sm">


          {/* Full name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Full name <span className="text-red-400">*</span>
              <span className="text-gray-400 font-normal ml-1">— shown to clients</span>
            </label>
            <input
              value={fullName}
              onChange={e => setFullName(e.target.value)}
              placeholder="e.g. Dr Sarah Johnson"
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          {/* Profile photo */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Profile photo</label>
            <AvatarUpload
              userId={profile.id}
              existingUrl={avatarUrl}
              onUpload={(url) => setAvatarUrl(url)}
            />
          </div>

          {/* Bio */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Bio <span className="text-gray-400 font-normal">(shown to clients)</span>
            </label>
            <textarea
              value={bio}
              onChange={e => setBio(e.target.value)}
              rows={4}
              placeholder="Tell clients about your approach, experience, and specialties..."
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          {/* Specializations */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Specializations <span className="text-gray-400 font-normal">(comma separated)</span>
            </label>
            <input
              value={specializations}
              onChange={e => setSpecializations(e.target.value)}
              placeholder="e.g. Anxiety, Depression, CBT, Trauma"
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          {/* Therapy types */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Types of therapy offered
            </label>
            <div className="flex flex-wrap gap-2">
              {THERAPY_TYPES.map(type => (
                <button
                  key={type}
                  type="button"
                  onClick={() => toggleTherapyType(type)}
                  className={`text-xs px-3 py-1.5 rounded-full border transition ${
                    therapyTypes.includes(type)
                      ? 'bg-teal-600 text-white border-teal-600'
                      : 'border-gray-200 text-gray-600 hover:border-teal-400'
                  }`}>
                  {type}
                </button>
              ))}
            </div>
          </div>

          {/* Languages */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Languages spoken
            </label>
            <div className="flex flex-wrap gap-2">
              {LANGUAGES.map(lang => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => toggleLanguage(lang)}
                  className={`text-xs px-3 py-1.5 rounded-full border transition ${
                    languages.includes(lang)
                      ? 'bg-teal-600 text-white border-teal-600'
                      : 'border-gray-200 text-gray-600 hover:border-teal-400'
                  }`}>
                  {lang}
                </button>
              ))}
            </div>
          </div>

          {/* Location */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
              <input
                value={locationCity}
                onChange={e => setLocationCity(e.target.value)}
                placeholder="e.g. London"
                className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Country</label>
              <input
                value={locationCountry}
                onChange={e => setLocationCountry(e.target.value)}
                placeholder="e.g. United Kingdom"
                className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
          </div>

          {/* Hourly rate */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Session rate (£) <span className="text-red-400">*</span>
              <span className="text-gray-400 font-normal ml-1">— clients see this before booking</span>
            </label>
            <input
              type="number"
              value={hourlyRate}
              onChange={e => setHourlyRate(e.target.value)}
              placeholder="e.g. 80"
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          {/* Years of experience */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Years of experience
            </label>
            <input
              type="number"
              value={yearsExperience}
              onChange={e => setYearsExperience(e.target.value)}
              placeholder="e.g. 8"
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          {/* Qualifications */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Qualifications <span className="text-gray-400 font-normal">(comma separated)</span>
            </label>
            <input
              value={qualifications}
              onChange={e => setQualifications(e.target.value)}
              placeholder="e.g. BACP Accredited, MSc Counselling Psychology, HCPC Registered"
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          {/* Session format */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Session format</label>
            <div className="flex gap-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={offersOnline}
                  onChange={e => setOffersOnline(e.target.checked)}
                  className="w-4 h-4 text-teal-600 rounded"
                />
                <span className="text-sm text-gray-600">Online sessions</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={offersInPerson}
                  onChange={e => setOffersInPerson(e.target.checked)}
                  className="w-4 h-4 text-teal-600 rounded"
                />
                <span className="text-sm text-gray-600">In-person sessions</span>
              </label>
            </div>
          </div>

          {/* Timezone */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Your timezone{' '}
              <span className="text-gray-400 font-normal">
                (clients see your availability in their local time)
              </span>
            </label>
            <select
              value={timezone}
              onChange={e => setTimezone(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500">
              {COMMON_TIMEZONES.map(tz => (
                <option key={tz.value} value={tz.value}>{tz.label}</option>
              ))}
            </select>
          </div>

          {/* Credentials */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Credentials{' '}
              <span className="text-gray-400 font-normal">
                (degree, licence certificate — PDF or image)
              </span>
            </label>
            {therapist?.credentials_url && (
              <p className="text-sm text-teal-600 mb-2">✓ Credential already uploaded</p>
            )}
            <input
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={e => setFile(e.target.files?.[0] || null)}
              className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:bg-teal-50 file:text-teal-700 hover:file:bg-teal-100"
            />
            <p className="text-xs text-gray-400 mt-1">
              Upload your degree or professional licence. Only reviewed by admin — never shown to clients.
            </p>
          </div>

          {/* Professional insurance */}
          <div className="border-t border-gray-100 pt-6">
            <h3 className="font-medium text-gray-800 mb-4">Professional insurance</h3>
            <p className="text-xs text-gray-500 mb-4">
              Professional indemnity insurance is required to practice.
              Upload your certificate below.
            </p>

            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Insurance provider
                </label>
                <input
                  value={insuranceProvider}
                  onChange={e => setInsuranceProvider(e.target.value)}
                  placeholder="e.g. Balens, HCIS, Howden"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Policy expiry date
                </label>
                <input
                  type="date"
                  value={insuranceExpiry}
                  onChange={e => setInsuranceExpiry(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Insurance certificate{' '}
                <span className="text-gray-400 font-normal">(PDF or image)</span>
              </label>
              {therapist?.insurance_url && (
                <p className="text-sm text-teal-600 mb-2">✓ Insurance certificate already uploaded</p>
              )}
              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={e => setInsuranceFile(e.target.files?.[0] || null)}
                className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:bg-teal-50 file:text-teal-700 hover:file:bg-teal-100"
              />
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
              <p className="text-sm font-medium text-blue-700 mb-3">
                Don't have insurance yet? Find a provider:
              </p>
              <div className="grid grid-cols-2 gap-2">
                {INSURANCE_LINKS.map(link => (
                  <a
                    key={link.label}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-xs text-blue-700 hover:text-blue-900 hover:underline py-1">
                    <span>{link.flag}</span>
                    <span>{link.label}</span>
                  </a>
                ))}
              </div>
            </div>
          </div>

          {error && <p className="text-red-500 text-sm">{error}</p>}

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-teal-600 text-white py-2.5 rounded-lg font-medium hover:bg-teal-700 transition disabled:opacity-50">
            {saving
              ? 'Saving...'
              : saved
              ? '✓ Saved!'
              : status === 'rejected'
              ? 'Resubmit for review'
              : 'Save profile'}
          </button>
        </form>

        {/* Reviews section */}
        {reviews.length > 0 && (
          <div className="mt-10">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">
              Your approved reviews ({reviews.length})
            </h3>
            <div className="space-y-4">
              {reviews.map((r: any) => (
                <div key={r.id} className="bg-white rounded-xl p-5 shadow-sm">
                  <div className="flex items-center gap-2 mb-2">
                    {Array.from({ length: 5 }, (_, i) => (
                      <span key={i} className={i < r.rating ? 'text-amber-400' : 'text-gray-200'}>
                        ★
                      </span>
                    ))}
                    <span className="text-sm text-gray-500 ml-1">{r.rating}/5</span>
                  </div>
                  {r.content && (
                    <p className="text-sm text-gray-600 italic mb-2">"{r.content}"</p>
                  )}
                  <p className="text-xs text-gray-400">
                    {new Date(r.created_at).toLocaleDateString('en-GB', {
                      day: 'numeric', month: 'long', year: 'numeric',
                    })}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Delete account */}
        <div className="mt-10">
          <div className="bg-white rounded-xl p-5 shadow-sm border border-red-100">
            <h3 className="font-semibold text-red-700 mb-2">Delete account</h3>
            <p className="text-sm text-gray-500 mb-4">
              Permanently delete your account and all associated data.
              This cannot be undone.
            </p>
            <button
              onClick={() => setShowDeleteModal(true)}
              className="text-sm text-red-600 border border-red-200 px-4 py-2 rounded-lg hover:bg-red-50 transition">
              Delete my account
            </button>
          </div>
        </div>

      </div>
    </main>
  )
}
