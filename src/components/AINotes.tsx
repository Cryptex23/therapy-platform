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
  therapist,
  sessions,
  platformAIEnabled,
  aiStorageEnabled,
  consentRecords,
  allClients,
}: {
  profile: any
  therapist: any
  sessions: any[]
  platformAIEnabled: boolean
  aiStorageEnabled: boolean
  consentRecords: any[]
  allClients: any[]
}) {
  const [activeTab, setActiveTab] = useState<'generate' | 'consent'>('consent')
  const [therapistEnabled, setTherapistEnabled] = useState(therapist?.ai_notes_enabled ?? false)
  const [togglingTherapist, setTogglingTherapist] = useState(false)

  const [selectedSession, setSelectedSession] = useState<any>(sessions[0] || null)
  const [roughNotes, setRoughNotes] = useState('')
  const [noteType, setNoteType] = useState('soap')
  const [generating, setGenerating] = useState(false)
  const [generated, setGenerated] = useState('')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [copied, setCopied] = useState(false)
  const [saveTarget, setSaveTarget] = useState<'private' | 'shared'>('private')
  const [error, setError] = useState('')

  const [sendingConsent, setSendingConsent] = useState<string | null>(null)
  const [consentList, setConsentList] = useState(consentRecords)

  const toggleTherapistAI = async () => {
    setTogglingTherapist(true)
    const supabase = createClient()
    await supabase.from('therapists').update({
      ai_notes_enabled: !therapistEnabled,
    }).eq('id', profile.id)
    setTherapistEnabled(!therapistEnabled)
    setTogglingTherapist(false)
  }

  const sendConsentRequest = async (clientId: string) => {
    setSendingConsent(clientId)
    const supabase = createClient()
    const { data } = await supabase
      .from('ai_notes_consent')
      .insert({
        therapist_id: profile.id,
        client_id: clientId,
        therapist_consented: true,
        therapist_consented_at: new Date().toISOString(),
        status: 'pending',
      })
      .select('*, client:profiles!ai_notes_consent_client_id_fkey(full_name, email)')
      .single()
    if (data) setConsentList((l: any[]) => [...l, data])
    setSendingConsent(null)
  }

  const withdrawConsent = async (consentId: string) => {
    const supabase = createClient()
    await supabase.from('ai_notes_consent').update({
      therapist_consented: false,
      therapist_withdrawn_at: new Date().toISOString(),
      status: 'withdrawn',
    }).eq('id', consentId)
    setConsentList((l: any[]) => l.map((c: any) =>
      c.id === consentId ? { ...c, status: 'withdrawn', therapist_consented: false } : c
    ))
  }

  const handleGenerate = async () => {
    if (!roughNotes.trim()) { setError('Please enter some session notes first'); return }

    const consent = consentList.find((c: any) =>
      c.client_id === selectedSession?.client_id && c.status === 'active'
    )
    if (!consent) {
      setError('You need active AI notes consent from this client before generating notes.')
      return
    }

    setGenerating(true)
    setError('')
    setGenerated('')
    setCopied(false)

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

  const handleCopy = async () => {
    await navigator.clipboard.writeText(generated)
    setCopied(true)
    setTimeout(() => setCopied(false), 3000)
  }

  const handleSave = async () => {
    if (!generated || !selectedSession) return
    setSaving(true)
    const supabase = createClient()
    await supabase.from('notes').insert({
      author_id: profile.id,
      client_id: selectedSession.client_id,
      therapist_id: profile.id,
      title: `AI ${NOTE_TYPES.find(n => n.key === noteType)?.label} — ${new Date(selectedSession.scheduled_at).toLocaleDateString('en-GB')}`,
      content: generated,
      is_thread_message: false,
      type: saveTarget === 'private' ? 'therapist_to_client' : 'client_to_therapist',
    })
    setSaved(true)
    setSaving(false)
    setTimeout(() => setSaved(false), 3000)
  }

  const clientsWithoutConsent = allClients.filter((c: any) =>
    !consentList.find((r: any) => r.client_id === c.id)
  )

  const STATUS_STYLES: Record<string, string> = {
    pending: 'bg-amber-100 text-amber-700',
    active: 'bg-teal-100 text-teal-700',
    declined: 'bg-red-100 text-red-700',
    withdrawn: 'bg-gray-100 text-gray-600',
  }

  if (!platformAIEnabled) {
    return (
      <main className="min-h-screen bg-gray-50">
        <NavBar role="therapist" fullName={profile.full_name || profile.email} avatarUrl={profile.avatar_url} />
        <div className="max-w-2xl mx-auto px-8 py-10 text-center">
          <div className="text-4xl mb-4">🔒</div>
          <h2 className="text-xl font-bold text-gray-800 mb-2">AI notes are currently disabled</h2>
          <p className="text-gray-500">
            The platform administrator has disabled AI note generation.
            Contact support if you believe this is an error.
          </p>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <NavBar role="therapist" fullName={profile.full_name || profile.email} avatarUrl={profile.avatar_url} />

      <div className="max-w-3xl mx-auto px-8 py-10">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">AI session notes</h2>

        {/* Storage mode banner */}
        <div className={`rounded-xl p-3 mb-5 text-xs ${
          aiStorageEnabled
            ? 'bg-amber-50 border border-amber-200 text-amber-700'
            : 'bg-blue-50 border border-blue-200 text-blue-700'
        }`}>
          {aiStorageEnabled ? (
            <>
              <span className="font-medium">Storage ON:</span> Generated notes can be saved to the platform. Ensure you have GDPR lawful basis.
            </>
          ) : (
            <>
              <span className="font-medium">Storage OFF:</span> Notes are shown once for copying only — nothing is stored on this platform.
              Copy to Word, email, or your preferred system. You are responsible for any local storage.
            </>
          )}
        </div>

        {/* Therapist master toggle */}
        <div className={`rounded-xl p-4 mb-6 flex items-center justify-between ${
          therapistEnabled ? 'bg-teal-50 border border-teal-200' : 'bg-gray-50 border border-gray-200'
        }`}>
          <div>
            <p className="font-medium text-gray-800">AI notes for my practice</p>
            <p className="text-xs text-gray-500 mt-0.5">
              {therapistEnabled
                ? 'Enabled — you can request client consent and generate notes'
                : 'Disabled — enable to start using AI note generation'}
            </p>
          </div>
          <button
            type="button"
            onClick={toggleTherapistAI}
            disabled={togglingTherapist}
            className={`w-14 h-7 rounded-full transition-colors relative ${
              therapistEnabled ? 'bg-teal-500' : 'bg-gray-300'
            }`}>
            <span className={`absolute top-0.5 w-6 h-6 bg-white rounded-full shadow transition-transform ${
              therapistEnabled ? 'translate-x-7' : 'translate-x-0.5'
            }`} />
          </button>
        </div>

        {!therapistEnabled ? (
          <div className="bg-white rounded-xl p-8 shadow-sm text-center text-gray-400">
            <p className="text-lg mb-2">AI notes are turned off</p>
            <p className="text-sm">Enable the toggle above to get started</p>
          </div>
        ) : (
          <>
            {/* Tabs */}
            <div className="flex rounded-xl overflow-hidden border border-gray-200 mb-6">
              {[
                { key: 'consent', label: 'Client consent' },
                { key: 'generate', label: 'Generate notes' },
              ].map(tab => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key as any)}
                  className={`flex-1 py-2.5 text-sm font-medium transition ${
                    activeTab === tab.key ? 'bg-teal-600 text-white' : 'text-gray-500 hover:bg-gray-50'
                  }`}>
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Consent tab */}
            {activeTab === 'consent' && (
              <div className="space-y-4">
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-sm text-blue-700">
                  <p className="font-medium mb-1">How AI notes consent works</p>
                  <ul className="text-xs space-y-1 text-blue-600">
                    <li>• Best confirmed face-to-face during your video session</li>
                    <li>• You send a consent request — your client must actively agree in their sessions page</li>
                    <li>• Both parties must consent before any notes are generated</li>
                    <li>• Either party can withdraw consent at any time</li>
                    <li>• Withdrawal immediately stops AI notes for that client</li>
                    {!aiStorageEnabled && (
                      <li>• Notes are shown once only — nothing is stored on this platform</li>
                    )}
                  </ul>
                </div>

                {consentList.length > 0 && (
                  <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                    <div className="px-5 py-3 bg-gray-50 border-b border-gray-100">
                      <p className="text-xs font-medium text-gray-500">Consent records</p>
                    </div>
                    <div className="divide-y divide-gray-50">
                      {consentList.map((record: any) => (
                        <div key={record.id} className="flex items-center gap-3 px-5 py-3">
                          <div className="w-8 h-8 bg-teal-100 rounded-full flex items-center justify-center shrink-0">
                            <span className="text-teal-600 text-sm font-semibold">
                              {record.client?.full_name?.[0] || '?'}
                            </span>
                          </div>
                          <div className="flex-1">
                            <p className="text-sm font-medium text-gray-700">
                              {record.client?.full_name || 'Client'}
                            </p>
                            <div className="flex items-center gap-2 mt-0.5">
                              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_STYLES[record.status]}`}>
                                {record.status === 'pending' ? 'Awaiting client' :
                                 record.status === 'active' ? '✓ Both consented' :
                                 record.status === 'declined' ? 'Client declined' : 'Withdrawn'}
                              </span>
                            </div>
                          </div>
                          {(record.status === 'active' || record.status === 'pending') && (
                            <button
                              type="button"
                              onClick={() => withdrawConsent(record.id)}
                              className="text-xs text-red-400 hover:text-red-600 transition border border-red-100 px-2 py-1 rounded-lg">
                              Withdraw
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {clientsWithoutConsent.length > 0 && (
                  <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                    <div className="px-5 py-3 bg-gray-50 border-b border-gray-100">
                      <p className="text-xs font-medium text-gray-500">Request consent from clients</p>
                    </div>
                    <div className="divide-y divide-gray-50">
                      {clientsWithoutConsent.map((client: any) => (
                        <div key={client.id} className="flex items-center gap-3 px-5 py-3">
                          <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center shrink-0">
                            <span className="text-gray-500 text-sm font-semibold">
                              {client.full_name?.[0] || '?'}
                            </span>
                          </div>
                          <div className="flex-1">
                            <p className="text-sm font-medium text-gray-700">{client.full_name}</p>
                            <p className="text-xs text-gray-400">{client.email}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => sendConsentRequest(client.id)}
                            disabled={sendingConsent === client.id}
                            className="text-xs bg-teal-600 text-white px-3 py-1.5 rounded-lg hover:bg-teal-700 transition disabled:opacity-50">
                            {sendingConsent === client.id ? 'Sending...' : 'Request consent'}
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {clientsWithoutConsent.length === 0 && consentList.length === 0 && (
                  <div className="text-center py-12 text-gray-400 bg-white rounded-xl shadow-sm">
                    No clients yet — completed sessions will appear here
                  </div>
                )}
              </div>
            )}

            {/* Generate tab */}
            {activeTab === 'generate' && (
              <div className="space-y-5">
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-700">
                  <strong>Privacy:</strong> Your rough notes are sent to the AI and then immediately discarded.
                  {aiStorageEnabled
                    ? ' The structured note can be saved to the platform if you choose.'
                    : ' The structured note is shown once only — copy it before closing this page.'}
                </div>

                {sessions.length === 0 ? (
                  <div className="text-center py-12 text-gray-400 bg-white rounded-xl shadow-sm">
                    No completed sessions yet
                  </div>
                ) : (
                  <>
                    {/* Session selector */}
                    <div className="bg-white rounded-xl p-5 shadow-sm">
                      <label className="block text-sm font-medium text-gray-700 mb-2">Select session</label>
                      <select
                        value={selectedSession?.id || ''}
                        onChange={e => setSelectedSession(sessions.find((s: any) => s.id === e.target.value))}
                        className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500">
                        {sessions.map((s: any) => {
                          const consent = consentList.find((c: any) =>
                            c.client_id === s.client_id && c.status === 'active'
                          )
                          return (
                            <option key={s.id} value={s.id}>
                              {s.profiles?.full_name} —{' '}
                              {new Date(s.scheduled_at).toLocaleDateString('en-GB', {
                                weekday: 'short', day: 'numeric', month: 'short'
                              })}
                              {consent ? ' ✓' : ' (no consent)'}
                            </option>
                          )
                        })}
                      </select>
                      {selectedSession && !consentList.find((c: any) =>
                        c.client_id === selectedSession.client_id && c.status === 'active'
                      ) && (
                        <p className="text-amber-600 text-xs mt-2">
                          ⚠ No active AI notes consent for this client. Go to the Consent tab to request it.
                        </p>
                      )}
                    </div>

                    {/* Note type */}
                    <div className="bg-white rounded-xl p-5 shadow-sm">
                      <label className="block text-sm font-medium text-gray-700 mb-3">Note type</label>
                      <div className="space-y-2">
                        {NOTE_TYPES.map(type => (
                          <label key={type.key}
                            className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer border transition ${
                              noteType === type.key ? 'bg-teal-50 border-teal-300' : 'border-gray-100 hover:border-gray-200'
                            }`}>
                            <input type="radio" checked={noteType === type.key}
                              onChange={() => setNoteType(type.key)} className="text-teal-600" />
                            <div>
                              <p className="text-sm font-medium text-gray-700">{type.label}</p>
                              <p className="text-xs text-gray-400">{type.desc}</p>
                            </div>
                          </label>
                        ))}
                      </div>
                    </div>

                    {/* Rough notes */}
                    <div className="bg-white rounded-xl p-5 shadow-sm">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Your rough session notes
                      </label>
                      <p className="text-xs text-gray-400 mb-3">
                        Write freely — bullet points, shorthand, incomplete sentences are fine.
                      </p>
                      <textarea
                        value={roughNotes}
                        onChange={e => setRoughNotes(e.target.value)}
                        rows={8}
                        placeholder="e.g. Client presented anxious, discussed work stress, explored CBT thought challenging..."
                        className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                      />
                      {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
                      <button
                        type="button"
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
                            type="button"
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
                        <p className="text-xs text-gray-400 mt-2">Edit the note before saving if needed.</p>

                        {/* Copy button — always shown */}
                        <button
                          type="button"
                          onClick={handleCopy}
                          className={`mt-3 w-full py-2.5 rounded-lg text-sm font-medium border transition ${
                            copied
                              ? 'bg-green-50 border-green-300 text-green-700'
                              : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                          }`}>
                          {copied ? '✓ Copied to clipboard!' : '📋 Copy note to clipboard'}
                        </button>

                        {!aiStorageEnabled && (
                          <div className="mt-3 bg-amber-50 border border-amber-200 rounded-lg p-3 text-xs text-amber-700">
                            <strong>Storage is OFF.</strong> This note will not be saved to the platform.
                            Copy it now and save it to your preferred system (Word, email, etc).
                            Once you leave this page the note is gone.
                          </div>
                        )}

                        {/* Save options — only shown if storage is enabled */}
                        {aiStorageEnabled && (
                          <div className="border-t border-gray-100 pt-4 mt-4">
                            <label className="block text-sm font-medium text-gray-700 mb-2">Save to</label>
                            <div className="flex gap-4 mb-4">
                              {[
                                { key: 'private', label: 'My private notes only' },
                                { key: 'shared', label: 'Share with client' },
                              ].map(opt => (
                                <label key={opt.key} className="flex items-center gap-2 cursor-pointer">
                                  <input type="radio"
                                    checked={saveTarget === opt.key as any}
                                    onChange={() => setSaveTarget(opt.key as any)}
                                    className="text-teal-600" />
                                  <span className="text-sm text-gray-600">{opt.label}</span>
                                </label>
                              ))}
                            </div>
                            <button
                              type="button"
                              onClick={handleSave}
                              disabled={saving}
                              className="w-full bg-gray-800 text-white py-2.5 rounded-lg font-medium hover:bg-gray-900 transition disabled:opacity-50">
                              {saving ? 'Saving...' : saved ? '✓ Saved to notes!' : 'Save note to platform'}
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </main>
  )
}
