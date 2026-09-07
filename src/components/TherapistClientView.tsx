'use client'
import { useState } from 'react'
import Link from 'next/link'
import NavBar from '@/components/NavBar'
import { formatDateInTimezone, formatTimeInTimezone } from '@/lib/timezone'
import { createClient } from '@/lib/supabase/client'

const STATUS_STYLES: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-700',
  confirmed: 'bg-teal-100 text-teal-700',
  cancelled: 'bg-red-100 text-red-700',
  completed: 'bg-gray-100 text-gray-600',
}

export default function TherapistClientView({
  client,
  intake,
  sessions,
  notes,
  bundles,
  therapistId,
  therapistGatedTools = [],
  enabledToolSlugs = [],
  therapistRate,    // ← add new props HERE, in this list
  existingRate,
}: {
  client: any
  intake: any
  sessions: any[]
  notes: any[]
  bundles: any[]
  therapistId: string
  therapistGatedTools?: any[]
  enabledToolSlugs?: string[]
  therapistRate?: number   // ← add types HERE too
  existingRate?: any
}) {
  const [activeTab, setActiveTab] = useState<'overview' | 'sessions' | 'notes' | 'intake' | 'tools' | 'rates'>('overview')
  const [enabledTools, setEnabledTools] = useState<string[]>(enabledToolSlugs)
  const [savingTool, setSavingTool] = useState<string | null>(null)
  const [rateType, setRateType] = useState<'fixed' | 'percentage_discount'>('percentage_discount')
  const [fixedRate, setFixedRate] = useState('')
  const [discountPct, setDiscountPct] = useState('')
  const [rateReason, setRateReason] = useState('')
  const [savingRate, setSavingRate] = useState(false)
  const [rateSaved, setRateSaved] = useState(false)

  const completedSessions = sessions.filter(s => s.status === 'completed').length
  const upcomingSessions = sessions.filter(s =>
    ['pending', 'confirmed'].includes(s.status) && new Date(s.scheduled_at) > new Date()
  ).length
  const privateNotes = notes.filter(n => n.type === 'therapist_to_client' && !n.is_thread_message)

  const toggleTool = async (slug: string) => {
    setSavingTool(slug)
    const supabase = createClient()
    const isEnabled = enabledTools.includes(slug)

    if (isEnabled) {
      await supabase
        .from('client_tool_access')
        .update({ is_enabled: false })
        .eq('client_id', client.id)
        .eq('tool_slug', slug)
      setEnabledTools(e => e.filter(s => s !== slug))
    } else {
      await supabase
        .from('client_tool_access')
        .upsert({
          client_id: client.id,
          therapist_id: therapistId,
          tool_slug: slug,
          is_enabled: true,
          enabled_at: new Date().toISOString(),
        }, { onConflict: 'client_id,tool_slug' })
      setEnabledTools(e => [...e, slug])
    }
    setSavingTool(null)
  }

    const handleSaveRate = async () => {
      setSavingRate(true)
      const supabase = createClient()
      await supabase.from('therapist_client_rates').upsert({
        therapist_id: therapistId,
        client_id: client.id,
        rate_type: rateType,
        fixed_rate: rateType === 'fixed' ? parseFloat(fixedRate) : null,
        discount_percentage: rateType === 'percentage_discount' ? parseFloat(discountPct) : null,
        reason: rateReason || null,
        is_active: true,
      }, { onConflict: 'therapist_id,client_id' })
      setRateSaved(true)
      setSavingRate(false)
      setTimeout(() => setRateSaved(false), 3000)
    }

  const handleRemoveRate = async () => {
    if (!confirm('Remove custom rate? Client returns to your standard rate.')) return
    const supabase = createClient()
    await supabase.from('therapist_client_rates')
      .update({ is_active: false })
      .eq('therapist_id', therapistId)
      .eq('client_id', client.id)
    setFixedRate('')
    setDiscountPct('')
  }


  const categoryLabels: Record<string, string> = {
    clinical: '🏥 Clinical assessments',
    personality: '🧠 Personality',
    wellbeing: '💚 Wellbeing',
    exercise: '✨ Exercises',
    iq: '💡 Cognitive',
  }

  const toolCategories = [...new Set(therapistGatedTools.map(t => t.category))]

  return (
    <main className="min-h-screen bg-gray-50">
      <NavBar role="therapist" fullName="" />

      <div className="max-w-4xl mx-auto px-8 py-10">
        <Link href="/therapist/sessions" className="text-sm text-gray-500 hover:text-teal-600 mb-6 block">
          ← Back to sessions
        </Link>

        {/* Client header */}
        <div className="bg-white rounded-xl p-6 shadow-sm mb-6">
          <div className="flex items-center gap-4 mb-4">
            {client.avatar_url ? (
              <img src={client.avatar_url} alt=""
                className="w-16 h-16 rounded-full object-cover border border-gray-200" />
            ) : (
              <div className="w-16 h-16 rounded-full bg-teal-100 flex items-center justify-center">
                <span className="text-2xl text-teal-600">{client.full_name?.[0] || '?'}</span>
              </div>
            )}
            <div>
              <h2 className="text-xl font-bold text-gray-800">{client.full_name || 'Client'}</h2>
              <p className="text-sm text-gray-500">{client.email}</p>
              {client.phone && <p className="text-sm text-gray-500">{client.phone}</p>}
            </div>
          </div>

          <div className="grid grid-cols-4 gap-4">
            {[
              { label: 'Total sessions', value: sessions.length },
              { label: 'Completed', value: completedSessions },
              { label: 'Upcoming', value: upcomingSessions },
              { label: 'Your notes', value: privateNotes.length },
            ].map(s => (
              <div key={s.label} className="bg-gray-50 rounded-lg p-3 text-center">
                <p className="text-xl font-bold text-teal-600">{s.value}</p>
                <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Bundle credits */}
        {bundles.length > 0 && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6">
            <h3 className="text-sm font-medium text-amber-700 mb-2">Active session bundles</h3>
            {bundles.map((b: any) => (
              <div key={b.id} className="flex justify-between items-center text-sm">
                <span className="text-amber-700">{b.bundle?.name}</span>
                <span className="font-medium text-amber-800">
                  {b.sessions_remaining} of {b.sessions_total} sessions remaining
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Tabs */}
        <div className="flex rounded-xl overflow-hidden border border-gray-200 mb-6 flex-wrap">
          {[
            { key: 'overview', label: 'Overview' },
            { key: 'sessions', label: `Sessions (${sessions.length})` },
            { key: 'notes', label: `My notes (${privateNotes.length})` },
            { key: 'intake', label: 'Intake form' },
            { key: 'tools', label: `Tools (${enabledTools.length})` },
            { key: 'rates', label: 'Custom rate' },
          ].map(tab => (
            <button key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key as any)}
              className={`flex-1 py-2.5 text-sm font-medium transition ${
                activeTab === tab.key
                  ? 'bg-teal-600 text-white'
                  : 'text-gray-500 hover:bg-gray-50'
              }`}>
              {tab.label}
            </button>
          ))}
        </div>

        {/* Overview tab */}
        {activeTab === 'overview' && (
          <div className="space-y-4">
            {intake?.completed_at ? (
              <div className="bg-white rounded-xl p-6 shadow-sm">
                <h3 className="font-semibold text-gray-800 mb-4">Client summary</h3>
                {intake.presenting_issues && (
                  <div className="mb-3">
                    <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-1">Presenting issues</p>
                    <p className="text-sm text-gray-700">{intake.presenting_issues}</p>
                  </div>
                )}
                {intake.goals && (
                  <div className="mb-3">
                    <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-1">Goals</p>
                    <p className="text-sm text-gray-700">{intake.goals}</p>
                  </div>
                )}
                {intake.preferred_therapy_types?.length > 0 && (
                  <div className="mb-3">
                    <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-1">Preferred therapy types</p>
                    <div className="flex flex-wrap gap-1">
                      {intake.preferred_therapy_types.map((t: string) => (
                        <span key={t} className="text-xs bg-teal-50 text-teal-700 px-2 py-0.5 rounded-full">{t}</span>
                      ))}
                    </div>
                  </div>
                )}
                {intake.medications && (
                  <div className="mb-3">
                    <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-1">Medications</p>
                    <p className="text-sm text-gray-700">{intake.medications}</p>
                  </div>
                )}
                {intake.emergency_contact_name && (
                  <div className="mb-3">
                    <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-1">Emergency contact</p>
                    <p className="text-sm text-gray-700">
                      {intake.emergency_contact_name} — {intake.emergency_contact_phone}
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-white rounded-xl p-6 shadow-sm text-center text-gray-400">
                Client hasn't completed their intake form yet
              </div>
            )}
          </div>
        )}

        {/* Sessions tab */}
        {activeTab === 'sessions' && (
          <div className="space-y-3">
            {sessions.map(s => (
              <div key={s.id} className="bg-white rounded-xl p-4 shadow-sm">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="font-medium text-gray-700">
                      {formatDateInTimezone(s.scheduled_at, Intl.DateTimeFormat().resolvedOptions().timeZone)}
                    </p>
                    <p className="text-sm text-gray-500">
                      {formatTimeInTimezone(s.scheduled_at, Intl.DateTimeFormat().resolvedOptions().timeZone)} — {s.duration_minutes} mins
                    </p>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${STATUS_STYLES[s.status]}`}>
                    {s.status}
                  </span>
                </div>
                {s.notes && (
                  <p className="text-xs text-gray-400 mt-2 italic">Client note: "{s.notes}"</p>
                )}
              </div>
            ))}
            {sessions.length === 0 && (
              <div className="text-center py-12 text-gray-400 bg-white rounded-xl shadow-sm">
                No sessions yet
              </div>
            )}
          </div>
        )}

        {/* Notes tab */}
        {activeTab === 'notes' && (
          <div className="space-y-4">
            <div className="flex justify-end">
              <Link href="/therapist/notes"
                className="text-sm bg-teal-600 text-white px-4 py-2 rounded-lg hover:bg-teal-700 transition">
                Go to notes
              </Link>
            </div>
            {privateNotes.map(note => (
              <div key={note.id} className="bg-white rounded-xl p-5 shadow-sm">
                {note.title && <h4 className="font-medium text-gray-800 mb-1">{note.title}</h4>}
                <p className="text-xs text-gray-400 mb-2">
                  {new Date(note.created_at).toLocaleDateString('en-GB', {
                    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
                  })}
                </p>
                <p className="text-sm text-gray-600 whitespace-pre-wrap">{note.content}</p>
              </div>
            ))}
            {privateNotes.length === 0 && (
              <div className="text-center py-12 text-gray-400 bg-white rounded-xl shadow-sm">
                No private notes yet
              </div>
            )}
          </div>
        )}

        {/* Intake tab */}
        {activeTab === 'intake' && (
          <div className="bg-white rounded-xl p-6 shadow-sm">
            {intake?.completed_at ? (
              <div className="space-y-4">
                {[
                  { label: 'Presenting issues', value: intake.presenting_issues },
                  { label: 'Goals', value: intake.goals },
                  { label: 'Previous therapy', value: intake.previous_therapy ? `Yes — ${intake.previous_therapy_details || 'no details'}` : 'No' },
                  { label: 'Preferred language', value: intake.preferred_language },
                  { label: 'Session format preference', value: intake.preferred_session_type?.replace('_', ' ') },
                  { label: 'Availability notes', value: intake.availability_notes },
                  { label: 'Medications', value: intake.medications },
                  { label: 'Emergency contact', value: intake.emergency_contact_name ? `${intake.emergency_contact_name} — ${intake.emergency_contact_phone}` : null },
                  { label: 'GP', value: intake.gp_name ? `${intake.gp_name} — ${intake.gp_phone}` : null },
                  { label: 'Additional notes', value: intake.additional_notes },
                ].filter(f => f.value).map(f => (
                  <div key={f.label}>
                    <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-1">{f.label}</p>
                    <p className="text-sm text-gray-700">{f.value}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-gray-400">
                Client hasn't completed their intake form yet
              </div>
            )}
          </div>
        )}

        {/* Tools tab */}
        {activeTab === 'tools' && (
          <div className="space-y-4">
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-sm text-blue-700">
              <p className="font-medium mb-1">Therapist-enabled tools</p>
              <p className="text-xs text-blue-600">
                Toggle tools on to make them visible to {client.full_name?.split(' ')[0] || 'this client'}
                in their tools page. Only tools marked as "therapist-enabled" by the admin appear here.
              </p>
            </div>

            {therapistGatedTools.length === 0 ? (
              <div className="bg-white rounded-xl p-8 shadow-sm text-center text-gray-400">
                No therapist-gated tools configured on this platform yet.
              </div>
            ) : (
              toolCategories.map(cat => (
                <div key={cat} className="bg-white rounded-xl shadow-sm overflow-hidden">
                  <div className="px-5 py-3 bg-gray-50 border-b border-gray-100">
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                      {categoryLabels[cat] || cat}
                    </p>
                  </div>
                  <div className="divide-y divide-gray-50">
                    {therapistGatedTools.filter(t => t.category === cat).map(tool => {
                      const isEnabled = enabledTools.includes(tool.slug)
                      return (
                        <div key={tool.slug} className="flex items-center justify-between px-5 py-4">
                          <div className="flex-1 min-w-0 mr-4">
                            <p className="text-sm font-medium text-gray-700">{tool.name}</p>
                            <p className="text-xs text-gray-400 mt-0.5 truncate">{tool.description}</p>
                          </div>
                          <div className="flex items-center gap-3 shrink-0">
                            <span className={`text-xs font-medium ${isEnabled ? 'text-teal-600' : 'text-gray-400'}`}>
                              {isEnabled ? 'Enabled' : 'Off'}
                            </span>
                            <button
                              type="button"
                              onClick={() => toggleTool(tool.slug)}
                              disabled={savingTool === tool.slug}
                              className={`w-11 h-6 rounded-full transition-colors relative disabled:opacity-50 ${
                                isEnabled ? 'bg-teal-500' : 'bg-gray-300'
                              }`}>
                              <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${
                                isEnabled ? 'translate-x-5' : 'translate-x-0.5'
                              }`} />
                            </button>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'rates' && (
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <h3 className="font-semibold text-gray-800 mb-2">
              Custom rate for {client.full_name?.split(' ')[0]}
            </h3>
            <p className="text-sm text-gray-500 mb-5">
              Your standard rate is <strong>£{therapistRate || '—'}/session</strong>.
              Set a discount or fixed rate for this client only.
            </p>

            <div className="grid grid-cols-2 gap-3 mb-5">
              {[
                { value: 'percentage_discount', label: '% Discount', desc: 'Reduce your rate by a percentage' },
                { value: 'fixed', label: 'Fixed rate', desc: 'Set a specific price' },
              ].map(opt => (
                <button key={opt.value} onClick={() => setRateType(opt.value as any)}
                  className={`p-4 rounded-xl border text-left transition ${
                    rateType === opt.value ? 'bg-teal-50 border-teal-300' : 'border-gray-200 hover:border-gray-300'
                  }`}>
                  <p className="font-medium text-gray-700 text-sm">{opt.label}</p>
                  <p className="text-xs text-gray-400 mt-1">{opt.desc}</p>
                </button>
              ))}
            </div>

            {rateType === 'percentage_discount' && (
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Discount %</label>
                <div className="flex gap-2 flex-wrap mb-2">
                  {[10, 20, 25, 30, 50].map(pct => (
                    <button key={pct} onClick={() => setDiscountPct(pct.toString())}
                      className={`text-sm px-4 py-2 rounded-lg border transition ${
                        discountPct === pct.toString()
                          ? 'bg-teal-600 text-white border-teal-600'
                          : 'border-gray-200 text-gray-600 hover:border-teal-400'
                      }`}>
                      {pct}%
                    </button>
                  ))}
                </div>
                <input type="number" value={discountPct}
                  onChange={e => setDiscountPct(e.target.value)}
                  placeholder="Or type a custom %"
                  min="0" max="100"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
                {discountPct && therapistRate && (
                  <p className="text-sm text-teal-600 mt-2">
                    → Client pays £{(therapistRate * (1 - parseFloat(discountPct) / 100)).toFixed(0)}/session
                  </p>
                )}
              </div>
            )}

            {rateType === 'fixed' && (
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Fixed rate (£)</label>
                <div className="flex items-center gap-2">
                  <span className="text-gray-500 font-medium">£</span>
                  <input type="number" value={fixedRate}
                    onChange={e => setFixedRate(e.target.value)}
                    placeholder="e.g. 50" min="0"
                    className="w-40 border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
                  <span className="text-gray-500 text-sm">per session</span>
                </div>
                {fixedRate && therapistRate && parseFloat(fixedRate) < therapistRate && (
                  <p className="text-sm text-teal-600 mt-2">
                    {Math.round((1 - parseFloat(fixedRate) / therapistRate) * 100)}% below your standard rate
                  </p>
                )}
              </div>
            )}

            <div className="mb-5">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Reason (private, for your records)
              </label>
              <input value={rateReason} onChange={e => setRateReason(e.target.value)}
                placeholder="e.g. sliding scale, long-term client discount..."
                className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
            </div>

            <div className="flex gap-3">
              <button onClick={handleSaveRate}
                disabled={savingRate || (rateType === 'fixed' ? !fixedRate : !discountPct)}
                className="flex-1 bg-teal-600 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-teal-700 transition disabled:opacity-50">
                {savingRate ? 'Saving...' : rateSaved ? '✓ Rate saved!' : 'Save custom rate'}
              </button>
              {existingRate?.is_active && (
                <button onClick={handleRemoveRate}
                  className="border border-red-200 text-red-600 px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-red-50 transition">
                  Remove
                </button>
              )}
            </div>
          </div>
        )}



      </div>
    </main>
  )
}
