'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import NavBar from '@/components/NavBar'

export default function TherapistDataSettings({ profile, settings }: any) {
  const [form, setForm] = useState({
    session_notes_retention_days: settings?.session_notes_retention_days ?? 2555,
    client_records_retention_days: settings?.client_records_retention_days ?? 2555,
    assessment_results_retention_days: settings?.assessment_results_retention_days ?? 365,
    store_session_notes: settings?.store_session_notes ?? true,
    store_assessment_results: settings?.store_assessment_results ?? true,
    store_chat_messages: settings?.store_chat_messages ?? true,
    consent_form_url: settings?.consent_form_url ?? '',
  })
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const update = (field: string, value: any) => setForm(f => ({ ...f, [field]: value }))

  const handleSave = async () => {
    setSaving(true)
    const supabase = createClient()
    await supabase.from('therapist_data_settings').upsert({
      therapist_id: profile.id,
      ...form,
      updated_at: new Date().toISOString(),
    }, { onConflict: 'therapist_id' })
    setSaved(true)
    setSaving(false)
    setTimeout(() => setSaved(false), 3000)
  }

  const RETENTION_OPTIONS = [
    { value: 365, label: '1 year' },
    { value: 730, label: '2 years' },
    { value: 1825, label: '5 years' },
    { value: 2555, label: '7 years (UK standard)' },
    { value: 3650, label: '10 years' },
    { value: 5475, label: '15 years' },
  ]

  return (
    <main className="min-h-screen bg-gray-50">
      <NavBar role="therapist" fullName={profile.full_name || profile.email} avatarUrl={profile.avatar_url} />
      <div className="max-w-2xl mx-auto px-8 py-10">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Data & compliance settings</h2>
        <p className="text-gray-500 mb-2">
          As an independent practitioner, you are the data controller for your clients' records.
          Configure your data policies here.
        </p>

        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6">
          <p className="text-xs font-medium text-amber-700 mb-1">Your responsibilities as data controller</p>
          <p className="text-xs text-amber-600">
            Under UK GDPR and your professional body's guidelines, you are responsible for
            obtaining client consent, defining retention periods, and responding to client data requests.
            TherapyConnect processes data only on your instruction as your data processor.
          </p>
        </div>

        <div className="space-y-5">

          {/* Retention periods */}
          <div className="bg-white rounded-xl p-5 shadow-sm">
            <h3 className="font-semibold text-gray-800 mb-4">Data retention periods</h3>
            <p className="text-xs text-gray-500 mb-4">
              BACP recommends retaining client records for 7 years after last contact (or until age 25 for under-18s).
              These settings determine how long data is kept before being flagged for deletion.
            </p>
            <div className="space-y-4">
              {[
                { field: 'session_notes_retention_days', label: 'Session & clinical notes' },
                { field: 'client_records_retention_days', label: 'Client records & intake forms' },
                { field: 'assessment_results_retention_days', label: 'Assessment results (PHQ-9 etc.)' },
              ].map(({ field, label }) => (
                <div key={field} className="flex items-center justify-between">
                  <label className="text-sm text-gray-700">{label}</label>
                  <select value={form[field as keyof typeof form]}
                    onChange={e => update(field, parseInt(e.target.value))}
                    className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500">
                    {RETENTION_OPTIONS.map(opt => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          </div>

          {/* What to store */}
          <div className="bg-white rounded-xl p-5 shadow-sm">
            <h3 className="font-semibold text-gray-800 mb-4">Note-taking policy</h3>
            <div className="space-y-3">
              {[
                { field: 'store_session_notes', label: 'Allow session notes to be stored on platform', desc: 'Includes AI-generated summaries and manual notes' },
                { field: 'store_assessment_results', label: 'Allow client assessment results to be stored', desc: 'PHQ-9, GAD-7, and other tool results shared by clients' },
                { field: 'store_chat_messages', label: 'Allow shared thread messages to be stored', desc: 'Messages exchanged between you and clients via the platform' },
              ].map(({ field, label, desc }) => (
                <label key={field} className="flex items-start gap-3 cursor-pointer p-3 rounded-lg hover:bg-gray-50">
                  <input type="checkbox" checked={form[field as keyof typeof form] as boolean}
                    onChange={e => update(field, e.target.checked)}
                    className="w-4 h-4 text-teal-600 rounded mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-gray-700">{label}</p>
                    <p className="text-xs text-gray-400">{desc}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Consent form */}
          <div className="bg-white rounded-xl p-5 shadow-sm">
            <h3 className="font-semibold text-gray-800 mb-2">Client consent form URL</h3>
            <p className="text-xs text-gray-500 mb-3">
              Link to your own consent form (e.g. a Google Doc or PDF). Clients will be shown
              this link during their intake process.
            </p>
            <input value={form.consent_form_url}
              onChange={e => update('consent_form_url', e.target.value)}
              placeholder="https://docs.google.com/your-consent-form"
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
          </div>

          <button onClick={handleSave} disabled={saving}
            className="w-full bg-teal-600 text-white py-3 rounded-xl font-medium hover:bg-teal-700 transition disabled:opacity-50">
            {saving ? 'Saving...' : saved ? '✓ Saved!' : 'Save settings'}
          </button>
        </div>
      </div>
    </main>
  )
}