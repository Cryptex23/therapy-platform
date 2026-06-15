'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'

const ACCESS_LEVEL_LABELS: Record<string, string> = {
  public: 'Public',
  account: 'Account required',
  therapist_enabled: 'Therapist enabled',
}

export default function ClientToolAccess({
  clientId,
  therapistId,
  tools,
  enabledTools,
}: {
  clientId: string
  therapistId: string
  tools: any[]
  enabledTools: string[]
}) {
  const [enabled, setEnabled] = useState<string[]>(enabledTools)
  const [saving, setSaving] = useState<string | null>(null)

  const therapistTools = tools.filter(t => t.access_level === 'therapist_enabled')

  if (therapistTools.length === 0) {
    return (
      <div className="bg-white rounded-xl p-5 shadow-sm">
        <h3 className="font-semibold text-gray-800 mb-2">Tool access</h3>
        <p className="text-sm text-gray-400">No therapist-gated tools are configured on this platform yet.</p>
      </div>
    )
  }

  const toggle = async (slug: string) => {
    setSaving(slug)
    const supabase = createClient()
    const isEnabled = enabled.includes(slug)

    if (isEnabled) {
      // Disable
      await supabase
        .from('client_tool_access')
        .update({ is_enabled: false })
        .eq('client_id', clientId)
        .eq('tool_slug', slug)
      setEnabled(e => e.filter(s => s !== slug))
    } else {
      // Enable — upsert
      await supabase
        .from('client_tool_access')
        .upsert({
          client_id: clientId,
          therapist_id: therapistId,
          tool_slug: slug,
          is_enabled: true,
          enabled_at: new Date().toISOString(),
        }, { onConflict: 'client_id,tool_slug' })
      setEnabled(e => [...e, slug])
    }
    setSaving(null)
  }

  const categoryLabels: Record<string, string> = {
    clinical: '🏥 Clinical assessments',
    personality: '🧠 Personality',
    wellbeing: '💚 Wellbeing',
    exercise: '✨ Exercises',
    iq: '💡 Cognitive',
  }

  const categories = [...new Set(therapistTools.map(t => t.category))]

  return (
    <div className="bg-white rounded-xl shadow-sm overflow-hidden">
      <div className="px-5 py-4 border-b border-gray-100">
        <h3 className="font-semibold text-gray-800">Tool access</h3>
        <p className="text-xs text-gray-500 mt-0.5">
          Enable specific tools for this client. They will appear in the client's tools page.
        </p>
      </div>

      {categories.map(cat => (
        <div key={cat}>
          <div className="px-5 py-2 bg-gray-50 border-b border-gray-100">
            <p className="text-xs font-medium text-gray-400 uppercase tracking-wide">
              {categoryLabels[cat] || cat}
            </p>
          </div>
          <div className="divide-y divide-gray-50">
            {therapistTools.filter(t => t.category === cat).map(tool => {
              const isEnabled = enabled.includes(tool.slug)
              return (
                <div key={tool.slug} className="flex items-center justify-between px-5 py-3">
                  <div className="flex-1 min-w-0 mr-4">
                    <p className="text-sm font-medium text-gray-700">{tool.name}</p>
                    <p className="text-xs text-gray-400 truncate">{tool.description}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggle(tool.slug)}
                    disabled={saving === tool.slug}
                    className={`shrink-0 w-11 h-6 rounded-full transition-colors relative disabled:opacity-50 ${
                      isEnabled ? 'bg-teal-500' : 'bg-gray-300'
                    }`}>
                    <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${
                      isEnabled ? 'translate-x-5' : 'translate-x-0.5'
                    }`} />
                  </button>
                </div>
              )
            })}
          </div>
        </div>
      ))}
    </div>
  )
}
