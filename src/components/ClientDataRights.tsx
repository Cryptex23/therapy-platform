'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import NavBar from '@/components/NavBar'

export default function ClientDataRights({ profile, toolResults, notes }: any) {
  const [deleting, setDeleting] = useState<string | null>(null)
  const [exportLoading, setExportLoading] = useState(false)

  const deleteToolResult = async (id: string) => {
    setDeleting(id)
    const supabase = createClient()
    await supabase.from('tool_results').delete().eq('id', id).eq('user_id', profile.id)
    window.location.reload()
  }

  const exportMyData = async () => {
    setExportLoading(true)
    const supabase = createClient()

    const [{ data: sessions }, { data: intake }] = await Promise.all([
      supabase.from('sessions').select('*').eq('client_id', profile.id),
      supabase.from('intake_forms').select('*').eq('client_id', profile.id).single(),
    ])

    const exportData = {
      exported_at: new Date().toISOString(),
      profile: {
        full_name: profile.full_name,
        email: profile.email,
        created_at: profile.created_at,
      },
      sessions: (sessions || []).map(s => ({
        scheduled_at: s.scheduled_at,
        status: s.status,
        session_type: s.session_type,
        duration_minutes: s.duration_minutes,
      })),
      assessment_results: toolResults.map((r: any) => ({
        tool: r.tool?.name,
        score: r.score,
        score_label: r.score_label,
        completed_at: r.completed_at,
      })),
      intake_form: intake ? {
        presenting_issues: intake.presenting_issues,
        goals: intake.goals,
        completed_at: intake.completed_at,
      } : null,
    }

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `my-data-export-${new Date().toLocaleDateString('en-CA')}.json`
    a.click()
    setExportLoading(false)
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <NavBar role="client" fullName={profile.full_name || profile.email} avatarUrl={profile.avatar_url} />
      <div className="max-w-3xl mx-auto px-8 py-10">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">My data & privacy</h2>
        <p className="text-gray-500 mb-8">
          You have full control over your data. Export, review, or delete your information at any time.
        </p>

        {/* Rights summary */}
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-5 mb-6">
          <h3 className="font-semibold text-blue-800 mb-3">Your rights under UK GDPR</h3>
          <div className="grid grid-cols-2 gap-3">
            {[
              { right: 'Right to access', desc: 'Download all your data below' },
              { right: 'Right to erasure', desc: 'Delete your account and all data' },
              { right: 'Right to rectification', desc: 'Update your profile anytime' },
              { right: 'Right to portability', desc: 'Export in machine-readable format' },
              { right: 'Right to object', desc: 'Opt out of any data processing' },
              { right: 'Right to restrict', desc: 'Limit how your data is used' },
            ].map(r => (
              <div key={r.right} className="text-xs">
                <p className="font-medium text-blue-700">{r.right}</p>
                <p className="text-blue-600">{r.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Export */}
        <div className="bg-white rounded-xl p-5 shadow-sm mb-6">
          <h3 className="font-semibold text-gray-800 mb-2">Export my data</h3>
          <p className="text-sm text-gray-500 mb-4">
            Download a copy of all data we hold about you in JSON format.
            This includes your profile, sessions, and assessment results.
            Clinical notes written by your therapist are their records — contact them directly.
          </p>
          <button onClick={exportMyData} disabled={exportLoading}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition disabled:opacity-50">
            {exportLoading ? 'Preparing export...' : '📥 Download my data'}
          </button>
        </div>

        {/* Assessment results */}
        <div className="bg-white rounded-xl p-5 shadow-sm mb-6">
          <h3 className="font-semibold text-gray-800 mb-2">My assessment results</h3>
          <p className="text-sm text-gray-500 mb-4">
            These are assessment results you chose to save. You can delete any of them.
          </p>
          {toolResults.length === 0 ? (
            <p className="text-sm text-gray-400">No saved assessment results</p>
          ) : (
            <div className="space-y-2">
              {toolResults.map((r: any) => (
                <div key={r.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="text-sm font-medium text-gray-700">{r.tool?.name}</p>
                    <p className="text-xs text-gray-400">
                      Score: {r.score_label} · {new Date(r.completed_at).toLocaleDateString('en-GB')}
                    </p>
                  </div>
                  <button onClick={() => deleteToolResult(r.id)} disabled={deleting === r.id}
                    className="text-xs text-red-400 hover:text-red-600 transition disabled:opacity-50">
                    {deleting === r.id ? 'Deleting...' : 'Delete'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Delete account */}
        <div className="bg-white rounded-xl p-5 shadow-sm border border-red-100">
          <h3 className="font-semibold text-red-700 mb-2">Delete my account</h3>
          <p className="text-sm text-gray-500 mb-4">
            This permanently deletes your account and all associated data from our platform.
            Note: Your therapist holds their own clinical notes independently and you should
            contact them separately if you want those deleted.
          </p>
          <a href="mailto:privacy@therapyconnect.app?subject=Account deletion request"
            className="text-sm text-red-600 border border-red-200 px-4 py-2 rounded-lg hover:bg-red-50 transition inline-block">
            Request account deletion
          </a>
        </div>
      </div>
    </main>
  )
}