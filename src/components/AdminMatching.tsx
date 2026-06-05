'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import NavBar from '@/components/NavBar'

type Weights = {
  id: string
  therapy_type_match: number
  language_match: number
  timezone_match: number
  session_format_match: number
  specialization_match: number
  qualification_match: number
  years_experience_match: number
  gender_preference_match: number
  availability_match: number
}

const WEIGHT_LABELS: { key: keyof Weights, label: string, desc: string }[] = [
  { key: 'therapy_type_match', label: 'Therapy type match', desc: 'How much weight to give when a therapist offers the type of therapy the client prefers' },
  { key: 'specialization_match', label: 'Specialization match', desc: 'Match between therapist specializations and client presenting issues' },
  { key: 'language_match', label: 'Language match', desc: 'Whether the therapist speaks the client\'s preferred language' },
  { key: 'timezone_match', label: 'Timezone compatibility', desc: 'How close the therapist\'s timezone is to the client\'s' },
  { key: 'session_format_match', label: 'Session format match', desc: 'Online vs in-person preference alignment' },
  { key: 'qualification_match', label: 'Qualifications', desc: 'Weight given to therapist having higher or specific qualifications' },
  { key: 'years_experience_match', label: 'Years of experience', desc: 'More experienced therapists score higher' },
  { key: 'gender_preference_match', label: 'Gender preference', desc: 'Weight given when client has a gender preference for their therapist' },
  { key: 'availability_match', label: 'Availability match', desc: 'How well the therapist\'s schedule matches the client\'s notes' },
]

export default function AdminMatching({
  weights,
  adminId,
}: {
  weights: Weights
  adminId: string
}) {
  const [values, setValues] = useState<Weights>(weights)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const total = WEIGHT_LABELS.reduce((sum, w) => sum + (values[w.key] as number), 0)

  const handleSave = async () => {
    setSaving(true)
    const supabase = createClient()
    await supabase.from('matching_weights').update({
      ...values,
      updated_by: adminId,
      updated_at: new Date().toISOString(),
    }).eq('id', values.id)
    setSaved(true)
    setSaving(false)
    setTimeout(() => setSaved(false), 3000)
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <NavBar role="admin" fullName="Admin" isAdmin={true} />
      <div className="max-w-3xl mx-auto px-8 py-10">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">AI matching weights</h2>
        <p className="text-gray-500 mb-2">
          Control how the AI matches clients to therapists. Higher values mean that factor
          has more influence on the match score.
        </p>
        <p className="text-sm text-gray-400 mb-8">
          Total weight: <span className="font-medium text-gray-600">{total} points</span>
        </p>

        <div className="space-y-4">
          {WEIGHT_LABELS.map(({ key, label, desc }) => (
            <div key={key} className="bg-white rounded-xl p-5 shadow-sm">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h3 className="font-medium text-gray-800">{label}</h3>
                  <p className="text-xs text-gray-400 mt-0.5">{desc}</p>
                </div>
                <span className="text-lg font-bold text-teal-600 ml-4">
                  {values[key]}
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="50"
                value={values[key] as number}
                onChange={e => setValues(v => ({ ...v, [key]: parseInt(e.target.value) }))}
                className="w-full accent-teal-600"
              />
              <div className="flex justify-between text-xs text-gray-300 mt-1">
                <span>0 (ignore)</span>
                <span>25 (moderate)</span>
                <span>50 (critical)</span>
              </div>
            </div>
          ))}
        </div>

        <button
          onClick={handleSave}
          disabled={saving}
          className="mt-8 w-full bg-teal-600 text-white py-3 rounded-xl font-medium hover:bg-teal-700 transition disabled:opacity-50">
          {saving ? 'Saving...' : saved ? '✓ Saved!' : 'Save matching weights'}
        </button>
      </div>
    </main>
  )
}