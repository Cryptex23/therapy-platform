'use client'
import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import NavBar from '@/components/NavBar'

const THERAPY_TYPES = [
  'CBT', 'Psychodynamic', 'Person-centred', 'ACT', 'DBT', 'EMDR',
  'Family therapy', 'Couples therapy', 'Child therapy', 'Trauma-informed',
  'Mindfulness-based', 'Art therapy', 'Integrative',
]

const ISSUES = [
  'Anxiety', 'Depression', 'Stress', 'Trauma / PTSD', 'Grief & loss',
  'Relationship issues', 'Family conflict', 'Work / career', 'Self-esteem',
  'Anger management', 'Eating concerns', 'Addiction', 'OCD', 'Phobias',
  'Life transitions', 'Identity', 'Loneliness', 'Burnout',
]

export default function IntakeForm({
  profile,
  existing,
}: {
  profile: any
  existing: any
}) {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const totalSteps = 4

  const [therapyTypes, setTherapyTypes] = useState<string[]>(existing?.preferred_therapy_types || [])
  const [issues, setIssues] = useState<string[]>([])
  const [presentingIssues, setPresentingIssues] = useState(existing?.presenting_issues || '')
  const [goals, setGoals] = useState(existing?.goals || '')
  const [previousTherapy, setPreviousTherapy] = useState(existing?.previous_therapy || false)
  const [previousTherapyDetails, setPreviousTherapyDetails] = useState(existing?.previous_therapy_details || '')
  const [preferredGender, setPreferredGender] = useState(existing?.preferred_gender || 'no_preference')
  const [preferredLanguage, setPreferredLanguage] = useState(existing?.preferred_language || 'English')
  const [sessionType, setSessionType] = useState(existing?.preferred_session_type || 'no_preference')
  const [availabilityNotes, setAvailabilityNotes] = useState(existing?.availability_notes || '')
  const [emergencyName, setEmergencyName] = useState(existing?.emergency_contact_name || '')
  const [emergencyPhone, setEmergencyPhone] = useState(existing?.emergency_contact_phone || '')
  const [gpName, setGpName] = useState(existing?.gp_name || '')
  const [gpPhone, setGpPhone] = useState(existing?.gp_phone || '')
  const [medications, setMedications] = useState(existing?.medications || '')
  const [additionalNotes, setAdditionalNotes] = useState(existing?.additional_notes || '')
  const [saving, setSaving] = useState(false)
  const [isListening, setIsListening] = useState(false)
  const [activeVoiceField, setActiveVoiceField] = useState<string | null>(null)
  const recognitionRef = useRef<any>(null)

  const toggle = (arr: string[], setArr: (a: string[]) => void, val: string) => {
    setArr(arr.includes(val) ? arr.filter(v => v !== val) : [...arr, val])
  }

  const startVoice = (fieldName: string, setter: (v: string) => void, current: string) => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      alert('Voice input is not supported in your browser. Try Chrome.')
      return
    }
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    const recognition = new SpeechRecognition()
    recognition.continuous = true
    recognition.interimResults = true
    recognition.lang = 'en-GB'
    recognition.onresult = (event: any) => {
      const transcript = Array.from(event.results)
        .map((r: any) => r[0].transcript)
        .join('')
      setter(current + ' ' + transcript)
    }
    recognition.onend = () => { setIsListening(false); setActiveVoiceField(null) }
    recognition.start()
    recognitionRef.current = recognition
    setIsListening(true)
    setActiveVoiceField(fieldName)
  }

  const stopVoice = () => {
    recognitionRef.current?.stop()
    setIsListening(false)
    setActiveVoiceField(null)
  }

  const VoiceButton = ({ field, setter, current }: { field: string, setter: (v: string) => void, current: string }) => (
    <button
      type="button"
      onClick={() => activeVoiceField === field ? stopVoice() : startVoice(field, setter, current)}
      className={`text-xs px-2 py-1 rounded-lg border transition ml-2 ${
        activeVoiceField === field
          ? 'bg-red-50 text-red-600 border-red-200'
          : 'border-gray-200 text-gray-500 hover:border-teal-400'
      }`}>
      {activeVoiceField === field ? '⏹ Stop' : '🎤 Voice'}
    </button>
  )

  const handleSave = async (complete = false) => {
    setSaving(true)
    const supabase = createClient()
    const data = {
      client_id: profile.id,
      preferred_therapy_types: therapyTypes,
      presenting_issues: presentingIssues,
      goals,
      previous_therapy: previousTherapy,
      previous_therapy_details: previousTherapyDetails,
      preferred_gender: preferredGender,
      preferred_language: preferredLanguage,
      preferred_session_type: sessionType,
      availability_notes: availabilityNotes,
      emergency_contact_name: emergencyName,
      emergency_contact_phone: emergencyPhone,
      gp_name: gpName,
      gp_phone: gpPhone,
      medications,
      additional_notes: additionalNotes,
      updated_at: new Date().toISOString(),
      ...(complete ? { completed_at: new Date().toISOString() } : {}),
    }

    await supabase.from('intake_forms').upsert(data, { onConflict: 'client_id' })
    setSaving(false)
    if (complete) router.push('/therapists')
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <NavBar role="client" fullName={profile.full_name || profile.email} avatarUrl={profile.avatar_url} />

      <div className="max-w-2xl mx-auto px-8 py-10">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-1">Client intake form</h2>
          <p className="text-gray-500 text-sm mb-4">
            This helps us match you with the right therapist. All information is confidential.
          </p>
          {/* Progress bar */}
          <div className="flex gap-2">
            {Array.from({ length: totalSteps }, (_, i) => (
              <div key={i}
                className={`h-1.5 flex-1 rounded-full transition-all ${
                  i < step ? 'bg-teal-600' : 'bg-gray-200'
                }`} />
            ))}
          </div>
          <p className="text-xs text-gray-400 mt-2">Step {step} of {totalSteps}</p>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm">

          {/* Step 1: What brings you here */}
          {step === 1 && (
            <div className="space-y-6">
              <h3 className="font-semibold text-gray-800">What brings you to therapy?</h3>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Areas you'd like to work on
                </label>
                <div className="flex flex-wrap gap-2">
                  {ISSUES.map(issue => (
                    <button key={issue} type="button"
                      onClick={() => toggle(issues, setIssues, issue)}
                      className={`text-xs px-3 py-1.5 rounded-full border transition ${
                        issues.includes(issue)
                          ? 'bg-teal-600 text-white border-teal-600'
                          : 'border-gray-200 text-gray-600 hover:border-teal-400'
                      }`}>
                      {issue}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center mb-1">
                  <label className="text-sm font-medium text-gray-700">
                    Tell us more about what's brought you here
                  </label>
                  <VoiceButton field="presenting" setter={setPresentingIssues} current={presentingIssues} />
                </div>
                <textarea value={presentingIssues} onChange={e => setPresentingIssues(e.target.value)}
                  rows={4} placeholder="You can type here or use the voice button to speak freely..."
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
              </div>

              <div>
                <div className="flex items-center mb-1">
                  <label className="text-sm font-medium text-gray-700">
                    What are your goals for therapy?
                  </label>
                  <VoiceButton field="goals" setter={setGoals} current={goals} />
                </div>
                <textarea value={goals} onChange={e => setGoals(e.target.value)}
                  rows={3} placeholder="What would you like to achieve or feel differently about?"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Have you had therapy before?
                </label>
                <div className="flex gap-4">
                  {[{ label: 'Yes', value: true }, { label: 'No', value: false }].map(opt => (
                    <label key={opt.label} className="flex items-center gap-2 cursor-pointer">
                      <input type="radio" checked={previousTherapy === opt.value}
                        onChange={() => setPreviousTherapy(opt.value)}
                        className="text-teal-600" />
                      <span className="text-sm text-gray-600">{opt.label}</span>
                    </label>
                  ))}
                </div>
                {previousTherapy && (
                  <textarea value={previousTherapyDetails}
                    onChange={e => setPreviousTherapyDetails(e.target.value)}
                    rows={2} placeholder="Briefly describe your previous therapy experience..."
                    className="mt-3 w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
                )}
              </div>
            </div>
          )}

          {/* Step 2: Preferences */}
          {step === 2 && (
            <div className="space-y-6">
              <h3 className="font-semibold text-gray-800">Your preferences</h3>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Types of therapy you're interested in
                </label>
                <p className="text-xs text-gray-400 mb-2">Leave blank if you're not sure — we'll help match you</p>
                <div className="flex flex-wrap gap-2">
                  {THERAPY_TYPES.map(type => (
                    <button key={type} type="button"
                      onClick={() => toggle(therapyTypes, setTherapyTypes, type)}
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

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Therapist gender preference
                </label>
                <div className="flex gap-4">
                  {[
                    { label: 'No preference', value: 'no_preference' },
                    { label: 'Male', value: 'male' },
                    { label: 'Female', value: 'female' },
                    { label: 'Non-binary', value: 'non_binary' },
                  ].map(opt => (
                    <label key={opt.value} className="flex items-center gap-2 cursor-pointer">
                      <input type="radio" checked={preferredGender === opt.value}
                        onChange={() => setPreferredGender(opt.value)}
                        className="text-teal-600" />
                      <span className="text-sm text-gray-600">{opt.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Preferred session language
                </label>
                <input value={preferredLanguage} onChange={e => setPreferredLanguage(e.target.value)}
                  placeholder="e.g. English, Hindi..."
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Session format preference
                </label>
                <div className="flex gap-4">
                  {[
                    { label: 'Online', value: 'online' },
                    { label: 'In person', value: 'in_person' },
                    { label: 'No preference', value: 'no_preference' },
                  ].map(opt => (
                    <label key={opt.value} className="flex items-center gap-2 cursor-pointer">
                      <input type="radio" checked={sessionType === opt.value}
                        onChange={() => setSessionType(opt.value)}
                        className="text-teal-600" />
                      <span className="text-sm text-gray-600">{opt.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center mb-1">
                  <label className="text-sm font-medium text-gray-700">
                    Availability notes
                  </label>
                  <VoiceButton field="availability" setter={setAvailabilityNotes} current={availabilityNotes} />
                </div>
                <textarea value={availabilityNotes} onChange={e => setAvailabilityNotes(e.target.value)}
                  rows={2} placeholder="e.g. evenings only, weekends preferred, not Mondays..."
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
              </div>
            </div>
          )}

          {/* Step 3: Health & safety */}
          {step === 3 && (
            <div className="space-y-6">
              <h3 className="font-semibold text-gray-800">Health & safety information</h3>
              <p className="text-xs text-gray-500">
                This information is shared with your therapist to ensure your safety.
                It is not shared publicly.
              </p>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Emergency contact name
                  </label>
                  <input value={emergencyName} onChange={e => setEmergencyName(e.target.value)}
                    placeholder="Full name"
                    className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Emergency contact phone
                  </label>
                  <input value={emergencyPhone} onChange={e => setEmergencyPhone(e.target.value)}
                    placeholder="+44 7700 000000"
                    className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">GP name</label>
                  <input value={gpName} onChange={e => setGpName(e.target.value)}
                    placeholder="Dr..."
                    className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">GP phone</label>
                  <input value={gpPhone} onChange={e => setGpPhone(e.target.value)}
                    placeholder="Practice number"
                    className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
                </div>
              </div>

              <div>
                <div className="flex items-center mb-1">
                  <label className="text-sm font-medium text-gray-700">
                    Current medications <span className="text-gray-400 font-normal">(relevant to mental health)</span>
                  </label>
                  <VoiceButton field="medications" setter={setMedications} current={medications} />
                </div>
                <textarea value={medications} onChange={e => setMedications(e.target.value)}
                  rows={2} placeholder="List any medications relevant to your mental health, or write 'none'..."
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
              </div>
            </div>
          )}

          {/* Step 4: Anything else */}
          {step === 4 && (
            <div className="space-y-6">
              <h3 className="font-semibold text-gray-800">Anything else you'd like us to know?</h3>

              <div>
                <div className="flex items-center mb-1">
                  <label className="text-sm font-medium text-gray-700">
                    Additional notes
                  </label>
                  <VoiceButton field="additional" setter={setAdditionalNotes} current={additionalNotes} />
                </div>
                <textarea value={additionalNotes} onChange={e => setAdditionalNotes(e.target.value)}
                  rows={5}
                  placeholder="Anything else you'd like your therapist to know before your first session..."
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
              </div>

              <div className="bg-teal-50 border border-teal-200 rounded-xl p-4">
                <p className="text-sm text-teal-700 font-medium mb-1">You're almost done</p>
                <p className="text-xs text-teal-600">
                  After submitting, we'll use this information to find your best therapist matches.
                  You can update this form at any time from your profile.
                </p>
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="flex justify-between mt-8">
            <div>
              {step > 1 && (
                <button onClick={() => setStep(s => s - 1)}
                  className="border border-gray-200 px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-gray-50 transition">
                  Back
                </button>
              )}
            </div>
            <div className="flex gap-3">
              <button onClick={() => handleSave(false)} disabled={saving}
                className="border border-gray-200 px-4 py-2.5 rounded-lg text-sm text-gray-500 hover:bg-gray-50 transition disabled:opacity-50">
                Save draft
              </button>
              {step < totalSteps ? (
                <button onClick={() => setStep(s => s + 1)}
                  className="bg-teal-600 text-white px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-teal-700 transition">
                  Next
                </button>
              ) : (
                <button onClick={() => handleSave(true)} disabled={saving}
                  className="bg-teal-600 text-white px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-teal-700 transition disabled:opacity-50">
                  {saving ? 'Submitting...' : 'Submit and find therapists'}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}