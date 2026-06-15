'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import NavBar from '@/components/NavBar'

const CATEGORY_LABELS: Record<string, string> = {
  clinical: '🏥 Clinical assessments',
  personality: '🧠 Personality',
  wellbeing: '💚 Wellbeing',
  exercise: '✨ Exercises',
  iq: '💡 Cognitive',
}

export default function AdminSettings({
  settings,
  tools,
  adminId,
}: {
  settings: any[]
  tools: any[]
  adminId: string
}) {
  const getVal = (key: string) => {
    const s = settings.find(s => s.key === key)
    return s?.value
  }

  const [storeScores, setStoreScores] = useState(
    getVal('store_assessment_scores') === true || getVal('store_assessment_scores') === 'true'
  )
  const [storeNotes, setStoreNotes] = useState(
    getVal('store_session_notes') === true || getVal('store_session_notes') === 'true'
  )
  const [storeShared, setStoreShared] = useState(
    getVal('store_shared_notes') === true || getVal('store_shared_notes') === 'true'
  )
  const [aiNotesEnabled, setAiNotesEnabled] = useState(
    getVal('ai_notes_enabled') === true || getVal('ai_notes_enabled') === 'true'
  )
  const [aiNotesStorageEnabled, setAiNotesStorageEnabled] = useState(
    getVal('ai_notes_storage_enabled') === true || getVal('ai_notes_storage_enabled') === 'true'
  )
  const [toolsEnabled, setToolsEnabled] = useState<Record<string, boolean>>(
    getVal('tools_enabled') || {}
  )
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const saveSetting = async (key: string, value: any) => {
    const supabase = createClient()
    await supabase.from('platform_settings').upsert({
      key,
      value,
      updated_by: adminId,
      updated_at: new Date().toISOString(),
    }, { onConflict: 'key' })
  }

  const handleToggle = async (
    key: string,
    current: boolean,
    setter: (v: boolean) => void
  ) => {
    setter(!current)
    await saveSetting(key, !current)
  }

  const handleToolToggle = async (slug: string, current: boolean) => {
    const newTools = { ...toolsEnabled, [slug]: !current }
    setToolsEnabled(newTools)
    await saveSetting('tools_enabled', newTools)
  }

  const handleSaveAll = async () => {
    setSaving(true)
    await Promise.all([
      saveSetting('store_assessment_scores', storeScores),
      saveSetting('store_session_notes', storeNotes),
      saveSetting('store_shared_notes', storeShared),
      saveSetting('ai_notes_enabled', aiNotesEnabled),
      saveSetting('ai_notes_storage_enabled', aiNotesStorageEnabled),
      saveSetting('tools_enabled', toolsEnabled),
    ])
    setSaved(true)
    setSaving(false)
    setTimeout(() => setSaved(false), 3000)
  }

  const categories = [...new Set(tools.map(t => t.category))]

  return (
    <main className="min-h-screen bg-gray-50">
      <NavBar role="admin" fullName="Admin" isAdmin={true} />
      <div className="max-w-3xl mx-auto px-8 py-10">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Platform settings</h2>
        <p className="text-gray-500 mb-8">
          Control data storage, compliance settings, and tool availability.
        </p>

        {/* AI Notes settings */}
        <div className="bg-white rounded-xl p-6 shadow-sm mb-6">
          <h3 className="font-semibold text-gray-800 mb-1">AI session notes</h3>
          <p className="text-xs text-gray-500 mb-5">
            Control whether therapists can use AI to generate structured session notes,
            and whether those notes can be stored on the platform.
            Both therapist and client must consent before any AI notes are generated.
          </p>

          <div className="space-y-4">
            {/* AI notes master toggle */}
            <div className={`p-4 rounded-xl border ${
              aiNotesEnabled ? 'bg-teal-50 border-teal-200' : 'bg-gray-50 border-gray-200'
            }`}>
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <p className="font-medium text-gray-800">Enable AI note generation</p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Allows therapists to generate structured notes (SOAP, DAP, etc.) from their rough session notes using AI.
                    Requires dual consent from both therapist and client.
                  </p>
                  <p className={`text-xs mt-1 font-medium ${aiNotesEnabled ? 'text-teal-600' : 'text-gray-400'}`}>
                    {aiNotesEnabled ? '✓ AI note generation is available' : '○ AI note generation is disabled'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleToggle('ai_notes_enabled', aiNotesEnabled, setAiNotesEnabled)}
                  className={`shrink-0 w-12 h-6 rounded-full transition-colors relative ${
                    aiNotesEnabled ? 'bg-teal-500' : 'bg-gray-300'
                  }`}>
                  <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${
                    aiNotesEnabled ? 'translate-x-6' : 'translate-x-0.5'
                  }`} />
                </button>
              </div>
            </div>

            {/* AI notes storage toggle — only shown if AI notes enabled */}
            {aiNotesEnabled && (
              <div className={`p-4 rounded-xl border ${
                aiNotesStorageEnabled ? 'bg-amber-50 border-amber-200' : 'bg-gray-50 border-gray-200'
              }`}>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <p className="font-medium text-gray-800">Allow storage of AI notes</p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      When ON: therapists can save AI-generated notes to the platform database.
                      When OFF: notes are shown once for copying/downloading only — nothing is stored on the platform.
                      The therapist takes responsibility for any local storage.
                    </p>
                    <p className={`text-xs mt-1 font-medium ${aiNotesStorageEnabled ? 'text-amber-600' : 'text-green-600'}`}>
                      {aiNotesStorageEnabled
                        ? '⚠ High — AI notes stored on platform, special category data under GDPR'
                        : '✓ Notes shown in browser only — therapist responsible for local storage'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggle('ai_notes_storage_enabled', aiNotesStorageEnabled, setAiNotesStorageEnabled)}
                    className={`shrink-0 w-12 h-6 rounded-full transition-colors relative ${
                      aiNotesStorageEnabled ? 'bg-amber-500' : 'bg-gray-300'
                    }`}>
                    <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${
                      aiNotesStorageEnabled ? 'translate-x-6' : 'translate-x-0.5'
                    }`} />
                  </button>
                </div>

                {/* Scenario description */}
                <div className={`mt-3 rounded-lg p-3 text-xs ${
                  aiNotesStorageEnabled ? 'bg-amber-100 text-amber-700' : 'bg-green-50 text-green-700'
                }`}>
                  {aiNotesStorageEnabled ? (
                    <>
                      <p className="font-medium mb-1">Current scenario: AI notes + platform storage</p>
                      <p>Both parties consent → AI generates note → note saved to platform database → visible in therapist notes section.</p>
                    </>
                  ) : (
                    <>
                      <p className="font-medium mb-1">Current scenario: AI notes, no platform storage</p>
                      <p>Both parties consent → AI generates note → shown once with copy/download button → data disappears when page closes. Therapist can save locally (Word, email, etc).</p>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="mt-4 bg-blue-50 border border-blue-200 rounded-lg p-3">
            <p className="text-xs text-blue-700">
              <strong>Consent model:</strong> AI notes require a dual handshake — both the therapist and client
              must actively consent. Consent is best confirmed face-to-face during the video session.
              Either party can withdraw consent at any time, which immediately stops AI note generation for that pair.
            </p>
          </div>
        </div>

        {/* Data storage settings */}
        <div className="bg-white rounded-xl p-6 shadow-sm mb-6">
          <h3 className="font-semibold text-gray-800 mb-1">Data storage</h3>
          <p className="text-xs text-gray-500 mb-5">
            These settings control whether sensitive data is stored on the platform.
            Turning off storage reduces GDPR/HIPAA compliance burden.
            All toggles default to OFF — enable only when you have appropriate legal basis.
          </p>

          <div className="space-y-4">
            {[
              {
                key: 'store_assessment_scores',
                label: 'Store assessment scores',
                desc: 'PHQ-9, GAD-7, WEMWBS and other tool results. When OFF, scores are shown in browser only and never written to the database.',
                value: storeScores,
                setter: setStoreScores,
                risk: 'High — mental health data is special category under GDPR',
              },
              {
                key: 'store_session_notes',
                label: 'Store session notes',
                desc: 'Therapist private notes and AI-generated session summaries. When OFF, notes cannot be saved to the platform.',
                value: storeNotes,
                setter: setStoreNotes,
                risk: 'High — clinical notes are special category data',
              },
              {
                key: 'store_shared_notes',
                label: 'Store shared thread messages',
                desc: 'Messages exchanged between therapist and client. When OFF, the shared thread is disabled.',
                value: storeShared,
                setter: setStoreShared,
                risk: 'Medium — may contain sensitive disclosures',
              },
            ].map(({ key, label, desc, value, setter, risk }) => (
              <div key={key} className={`p-4 rounded-xl border ${
                value ? 'bg-amber-50 border-amber-200' : 'bg-gray-50 border-gray-200'
              }`}>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <p className="font-medium text-gray-800">{label}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{desc}</p>
                    <p className={`text-xs mt-1 font-medium ${value ? 'text-amber-600' : 'text-green-600'}`}>
                      {value ? `⚠ ${risk}` : '✓ Not storing — lower compliance risk'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggle(key, value, setter)}
                    className={`shrink-0 w-12 h-6 rounded-full transition-colors relative ${
                      value ? 'bg-amber-500' : 'bg-gray-300'
                    }`}>
                    <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${
                      value ? 'translate-x-6' : 'translate-x-0.5'
                    }`} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 bg-blue-50 border border-blue-200 rounded-lg p-3">
            <p className="text-xs text-blue-700">
              <strong>Compliance note:</strong> Before enabling any storage, ensure you have:
              ICO registration (UK), appropriate Privacy Policy, therapist DPA signed,
              and lawful basis under GDPR Article 6 and Article 9 for special category data.
            </p>
          </div>
        </div>

        {/* Tool visibility */}
        <div className="bg-white rounded-xl p-6 shadow-sm mb-6">
          <h3 className="font-semibold text-gray-800 mb-1">Tool visibility</h3>
          <p className="text-xs text-gray-500 mb-5">
            Control which tools appear on the platform. Disabled tools are hidden from all users.
          </p>

          {categories.map(cat => {
            const catTools = tools.filter(t => t.category === cat)
            return (
              <div key={cat} className="mb-5">
                <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-2">
                  {CATEGORY_LABELS[cat] || cat}
                </p>
                <div className="space-y-2">
                  {catTools.map(tool => {
                    const enabled = toolsEnabled[tool.slug] !== false
                    return (
                      <div key={tool.slug}
                        className="flex items-center justify-between p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition">
                        <div>
                          <p className="text-sm font-medium text-gray-700">{tool.name}</p>
                          <div className="flex gap-2 mt-0.5">
                            <span className="text-xs text-gray-400">~{tool.estimated_minutes} min</span>
                            {tool.is_public && (
                              <span className="text-xs text-green-600">Public</span>
                            )}
                            {tool.requires_account && (
                              <span className="text-xs text-blue-600">Members only</span>
                            )}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleToolToggle(tool.slug, enabled)}
                          className={`w-12 h-6 rounded-full transition-colors relative ${
                            enabled ? 'bg-teal-500' : 'bg-gray-300'
                          }`}>
                          <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${
                            enabled ? 'translate-x-6' : 'translate-x-0.5'
                          }`} />
                        </button>
                      </div>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>

        <button
          type="button"
          onClick={handleSaveAll}
          disabled={saving}
          className="w-full bg-teal-600 text-white py-3 rounded-xl font-medium hover:bg-teal-700 transition disabled:opacity-50">
          {saving ? 'Saving...' : saved ? '✓ All settings saved!' : 'Save all settings'}
        </button>
      </div>
    </main>
  )
}
