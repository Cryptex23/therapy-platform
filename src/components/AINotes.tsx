'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import NavBar from '@/components/NavBar'

const NOTE_TYPES = [
  { key: 'soap', label: 'SOAP note', desc: 'Subjective, Objective, Assessment, Plan' },
  { key: 'dap', label: 'DAP note', desc: 'Data, Assessment, Plan' },
  { key: 'client_summary', label: 'Client summary', desc: 'Plain-language summary for the client' },
  { key: 'homework', label: 'Homework tasks', desc: 'Practical exercises for the client' },
  { key: 'next_session', label: 'Next session focus', desc: 'Topics to address next time' },
]

export default function AINotes({
  profile,
  sessions,
}: {
  profile: any
  sessions: any[]
}) {
  const [selectedSession, setSelectedSession] = useState<any>(sessions[0] || null)
  const [roughNotes, setRoughNotes] = useState('')
  const [noteType, setNoteType] = useState('soap')
  const [generating, setGenerating] = useState(false)
  const [generated, setGenerated] = useState('')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [saveTarget, setSaveTarget] = useState<'private' | 'client' | 'both'>('private')
  const [error, setError] = useState('')

  const handleGenerate = async () => {
    if (!roughNotes.trim()) { setError('Please enter some session notes first'); return }
    setGenerating(true)
    setError('')
    setGenerated('')

    const response = await fetch('/api/ai/session-summary', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        roughNotes,
        sessionId: selectedSession?.id,
        clientName: selectedSession?.profiles?.full_name || 'the client',
        noteType,
      }),
    })

    const data = await response.json()
    if (data.error) { setError(data.error); setGenerating(false); return }
    setGenerated(data.text)
    setGenerating(false)
  }

  const handleSave = async () => {
    if (!generated || !selectedSession) return
    setSaving(true)
    const supabase = createClient()

    const baseNote = {
      author_id: profile.id,
      client_id: selectedSession.client_id,
      therapist_id: profile.id,
      title: `AI-generated ${NOTE_TYPES.find(n => n.key === noteType)?.label} — ${new Date(selectedSession.scheduled_at).toLocaleDateString('en-GB')}`,
      content: generated,
      is_thread_message: false,
    }

    if (saveTarget === 'private' || saveTarget === 'both') {
      await supabase.from('notes').insert({
        ...baseNote,
        type: 'therapist_to_client',
      })
    }

    if (saveTarget === 'client' || saveTarget === 'both') {
      await supabase.from('notes').insert({
        ...baseNote,
        type: 'client_to_therapist',
        author_id: profile.id,
      })
    }

    setSaved(true)
    setSaving(false)
    setTimeout(() => setSaved(false), 3000)
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <NavBar role="therapist" fullName={profile.full_name || profile.email} avatarUrl={profile.avatar_url} />

      <div className="max-w-3xl mx-auto px-8 py-10">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">AI session notes</h2>
        <p className="text-gray-500 mb-2">
          Type your rough session notes and AI will structure them professionally.
        </p>
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 mb-8 text-xs text-amber-700">
          <strong>Privacy:</strong> Your rough notes are sent to the AI to generate structured notes, then discarded.
          Only the final structured note is saved — never the raw transcript or conversation.
          This aligns with HCPC, BACP and UKCP guidance on record keeping.
        </div>

        <div className="space-y-6">

          {/* Session selector */}
          {sessions.length > 0 && (
            <div className="bg-white rounded-xl p-5 shadow-sm">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select session
              </label>
              <select
                value={selectedSession?.id || ''}
                onChange={e => setSelectedSession(sessions.find(s => s.id === e.target.value))}
                className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500">
                {sessions.map(s => (
                  <option key={s.id} value={s.id}>
                    {s.profiles?.full_name} — {new Date(s.scheduled_at).toLocaleDateString('en-GB', {
                      weekday: 'short', day: 'numeric', month: 'short', year: 'numeric'
                    })}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Note type */}
          <div className="bg-white rounded-xl p-5 shadow-sm">
            <label className="block text-sm font-medium text-gray-700 mb-3">Note type</label>
            <div className="grid grid-cols-1 gap-2">
              {NOTE_TYPES.map(type => (
                <label key={type.key}
                  className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer border transition ${
                    noteType === type.key
                      ? 'bg-teal-50 border-teal-300'
                      : 'border-gray-100 hover:border-gray-200'
                  }`}>
                  <input type="radio" checked={noteType === type.key}
                    onChange={() => setNoteType(type.key)}
                    className="text-teal-600" />
                  <div>
                    <p className="text-sm font-medium text-gray-700">{type.label}</p>
                    <p className="text-xs text-gray-400">{type.desc}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Rough notes input */}
          <div className="bg-white rounded-xl p-5 shadow-sm">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Your rough session notes
            </label>
            <p className="text-xs text-gray-400 mb-3">
              Write freely — bullet points, shorthand, incomplete sentences are all fine.
              The AI will structure them professionally.
            </p>
            <textarea
              value={roughNotes}
              onChange={e => setRoughNotes(e.target.value)}
              rows={8}
              placeholder="e.g. Client presented anxious, discussed work stress, explored CBT thought challenging, client identified 3 negative patterns, homework: thought diary, good progress on sleep, next session: explore relationship with mother..."
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
            {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
            <button
              onClick={handleGenerate}
              disabled={generating || !roughNotes.trim()}
              className="mt-3 w-full bg-teal-600 text-white py-3 rounded-lg font-medium hover:bg-teal-700 transition disabled:opacity-50">
              {generating ? '✨ Generating...' : '✨ Generate structured note'}
            </button>
          </div>

          {/* Generated output */}
          {generated && (
            <div className="bg-white rounded-xl p-5 shadow-sm">
              <div className="flex justify-between items-center mb-3">
                <h3 className="font-semibold text-gray-800">Generated note</h3>
                <button
                  onClick={handleGenerate}
                  disabled={generating}
                  className="text-xs text-teal-600 border border-teal-200 px-3 py-1 rounded-lg hover:bg-teal-50 transition">
                  Regenerate
                </button>
              </div>
              <textarea
                value={generated}
                onChange={e => setGenerated(e.target.value)}
                rows={12}
                className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 font-mono"
              />
              <p className="text-xs text-gray-400 mt-2">
                You can edit the generated note before saving.
              </p>

              {/* Save options */}
              <div className="mt-4 border-t border-gray-100 pt-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Save to</label>
                <div className="flex gap-3 mb-4">
                  {[
                    { key: 'private', label: 'My private notes only' },
                    { key: 'client', label: 'Share with client' },
                    { key: 'both', label: 'Both' },
                  ].map(opt => (
                    <label key={opt.key} className="flex items-center gap-2 cursor-pointer">
                      <input type="radio"
                        checked={saveTarget === opt.key}
                        onChange={() => setSaveTarget(opt.key as any)}
                        className="text-teal-600" />
                      <span className="text-sm text-gray-600">{opt.label}</span>
                    </label>
                  ))}
                </div>
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="w-full bg-gray-800 text-white py-2.5 rounded-lg font-medium hover:bg-gray-900 transition disabled:opacity-50">
                  {saving ? 'Saving...' : saved ? '✓ Saved to notes!' : 'Save note'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  )
}