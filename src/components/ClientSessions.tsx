'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import NavBar from '@/components/NavBar'
import ReviewPrompt from '@/components/ReviewPrompt'
import ChangeRequestButton from '@/components/ChangeRequestButton'
import RescheduleRequest from '@/components/RescheduleRequest'
import { formatDateInTimezone, formatTimeInTimezone, getTimezoneAbbr } from '@/lib/timezone'

const STATUS_STYLES: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-700',
  confirmed: 'bg-teal-100 text-teal-700',
  cancelled: 'bg-red-100 text-red-700',
  completed: 'bg-gray-100 text-gray-600',
  rescheduled: 'bg-blue-100 text-blue-700',
}

function getCancellationInfo(scheduledAt: string, policy: any) {
  if (!policy) return null
  const sessionDate = new Date(scheduledAt)
  const now = new Date()
  const hoursUntil = (sessionDate.getTime() - now.getTime()) / (1000 * 60 * 60)

  if (hoursUntil < 0) return null

  const fullRefundDeadline = new Date(sessionDate.getTime() - policy.full_refund_hours * 60 * 60 * 1000)
  const partialRefundDeadline = new Date(sessionDate.getTime() - policy.partial_refund_hours * 60 * 60 * 1000)
  const noRefundDeadline = new Date(sessionDate.getTime() - policy.no_refund_hours * 60 * 60 * 1000)

  if (now < fullRefundDeadline) {
    return {
      label: `✅ Full refund available — cancel before ${fullRefundDeadline.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })} for 100% refund`,
      color: 'text-green-700',
      refund: 100
    }
  } else if (now < partialRefundDeadline) {
    return {
      label: `⚠ Partial refund — cancel before ${partialRefundDeadline.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })} for ${policy.partial_refund_percentage}% refund`,
      color: 'text-amber-600',
      refund: policy.partial_refund_percentage
    }
  } else if (now < noRefundDeadline) {
    return {
      label: `❌ No refund — cancellation window has passed (within ${policy.no_refund_hours}h of session)`,
      color: 'text-red-600',
      refund: 0
    }
  } else {
    return {
      label: `❌ No refund — session is within ${policy.no_refund_hours} hours`,
      color: 'text-red-600',
      refund: 0
    }
  }
}

// ── Moved outside parent component to prevent remount on state change ──────────
function PolicyBanner({ policy }: { policy: any }) {
  if (!policy) return null
  return (
    <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 mb-6 text-sm">
      <p className="font-medium text-gray-700 mb-2">Cancellation policy</p>
      <div className="flex flex-wrap gap-4">
        <span className="flex items-center gap-1.5 text-green-700">
          <span className="w-2 h-2 rounded-full bg-green-500 inline-block" />
          {Math.floor(policy.full_refund_hours / 24)}+ days notice → full refund
        </span>
        <span className="flex items-center gap-1.5 text-amber-700">
          <span className="w-2 h-2 rounded-full bg-amber-500 inline-block" />
          {Math.floor(policy.partial_refund_hours / 24)}–{Math.floor(policy.full_refund_hours / 24)} days → {policy.partial_refund_percentage}% refund
        </span>
        <span className="flex items-center gap-1.5 text-red-600">
          <span className="w-2 h-2 rounded-full bg-red-500 inline-block" />
          Within {policy.no_refund_hours}h → no refund
        </span>
      </div>
    </div>
  )
}

function SessionCard({
  s,
  policy,
  profile,
  loading,
  onCancel,
}: {
  s: any
  policy: any
  profile: any
  loading: string | null
  onCancel: (id: string) => void
}) {
  const cancelInfo = getCancellationInfo(s.scheduled_at, policy)
  const isUpcoming = ['pending', 'confirmed'].includes(s.status) && new Date(s.scheduled_at) > new Date()
  const isOnline = s.session_type === 'online' || !s.session_type
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm">
      <div className="flex justify-between items-start mb-3">
        <div>
          <h3 className="font-semibold text-gray-800">
            {s.profiles?.full_name || 'Your therapist'}
          </h3>
          <p className="text-sm text-gray-500">{s.profiles?.email}</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap justify-end">
          {s.session_type && (
            <span className={`text-xs px-2 py-1 rounded-full font-medium ${
              isOnline ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'
            }`}>
              {isOnline ? '🎥 Online' : '🏢 In person'}
            </span>
          )}
          <span className={`text-xs px-2 py-1 rounded-full font-medium ${STATUS_STYLES[s.status]}`}>
            {s.status}
          </span>
        </div>
      </div>

      <div className="bg-gray-50 rounded-lg p-3 mb-3 text-sm">
        <p className="font-medium text-gray-700">
          {formatDateInTimezone(s.scheduled_at, tz)}
        </p>
        <p className="text-gray-500">
          {formatTimeInTimezone(s.scheduled_at, tz)}{' '}
          ({getTimezoneAbbr(tz)}) — {s.duration_minutes} mins
        </p>
        {s.reschedule_count > 0 && (
          <p className="text-xs text-blue-600 mt-1">
            Rescheduled {s.reschedule_count} time{s.reschedule_count > 1 ? 's' : ''}
          </p>
        )}
      </div>

      {isUpcoming && cancelInfo && (
        <p className={`text-xs mb-3 ${cancelInfo.color}`}>
          ℹ {cancelInfo.label}
        </p>
      )}

      {isUpcoming && (
        <div className="flex gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => onCancel(s.id)}
            disabled={loading === s.id}
            className="text-sm px-3 py-1.5 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition disabled:opacity-50">
            {loading === s.id ? 'Cancelling...' : 'Cancel session'}
          </button>
          {s.status === 'confirmed' && isOnline && (
            <a href={`/session/${s.id}`}
              style={{ backgroundColor: '#16a34a', color: 'white', padding: '6px 12px', borderRadius: '8px', fontSize: '14px', fontWeight: '500', textDecoration: 'none', display: 'inline-block' }}>
              🎥 Join video session
            </a>
          )}
        </div>
      )}

      {isUpcoming && (
        <div className="mt-2 flex flex-wrap gap-2">
          <ChangeRequestButton
            sessionId={s.id}
            currentType={s.session_type || 'online'}
            clientId={profile.id}
          />
          <RescheduleRequest
            session={s}
            clientId={profile.id}
            availability={[]}
            existingSessions={[]}
            therapistTimezone="Europe/London"
            rescheduleCount={s.reschedule_count || 0}
            maxReschedules={policy?.max_reschedules || 3}
            rescheduleNoticeHours={policy?.reschedule_hours_notice || 24}
          />
        </div>
      )}
    </div>
  )
}
// ─────────────────────────────────────────────────────────────────────────────

export default function ClientSessions({
  sessions,
  profile,
  existingReviews,
  policy,
}: {
  sessions: any[]
  profile: any
  existingReviews: string[]
  policy?: any
}) {
  const [list, setList] = useState(sessions)
  const [loading, setLoading] = useState<string | null>(null)
  const [reviewed] = useState<string[]>(existingReviews)

  const cancel = async (id: string) => {
    setLoading(id)
    const supabase = createClient()
    await supabase.from('sessions').update({
      status: 'cancelled',
      cancelled_at: new Date().toISOString(),
    }).eq('id', id)
    setList(l => l.map(s => s.id === id ? { ...s, status: 'cancelled' } : s))
    setLoading(null)
  }

  const upcoming = list.filter(s =>
    ['pending', 'confirmed'].includes(s.status) &&
    new Date(s.scheduled_at) > new Date()
  )
  const completed = list.filter(s => s.status === 'completed')
  const cancelled = list.filter(s => s.status === 'cancelled')

  const completedTherapists = Array.from(
    new Map(completed.map(s => [s.therapist_id, {
      id: s.therapist_id,
      name: s.profiles?.full_name || 'Your therapist'
    }])).values()
  )

  return (
    <main className="min-h-screen bg-gray-50">
      <NavBar role="client" fullName={profile.full_name || profile.email} avatarUrl={profile.avatar_url} />

      <div className="max-w-3xl mx-auto px-8 py-10">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">My sessions</h2>

        <PolicyBanner policy={policy} />

        {upcoming.length > 0 && (
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-gray-700 mb-4">Upcoming ({upcoming.length})</h3>
            <div className="space-y-4">
              {upcoming.map(s => (
                <SessionCard
                  key={s.id}
                  s={s}
                  policy={policy}
                  profile={profile}
                  loading={loading}
                  onCancel={cancel}
                />
              ))}
            </div>
          </div>
        )}

        {completed.length > 0 && (
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-gray-700 mb-4">Completed ({completed.length})</h3>
            <div className="space-y-4">
              {completed.map(s => (
                <SessionCard
                  key={s.id}
                  s={s}
                  policy={policy}
                  profile={profile}
                  loading={loading}
                  onCancel={cancel}
                />
              ))}
            </div>
            {completedTherapists.some(t => !reviewed.includes(t.id)) && (
              <div className="mt-6 space-y-4">
                <h4 className="text-sm font-medium text-gray-500">Leave a review</h4>
                {completedTherapists.filter(t => !reviewed.includes(t.id)).map(t => (
                  <ReviewPrompt key={t.id} therapistId={t.id} therapistName={t.name} clientId={profile.id} />
                ))}
              </div>
            )}
          </div>
        )}

        {cancelled.length > 0 && (
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-gray-700 mb-4">Cancelled ({cancelled.length})</h3>
            <div className="space-y-4">
              {cancelled.map(s => (
                <SessionCard
                  key={s.id}
                  s={s}
                  policy={policy}
                  profile={profile}
                  loading={loading}
                  onCancel={cancel}
                />
              ))}
            </div>
          </div>
        )}

        {list.length === 0 && (
          <div className="text-center py-16 text-gray-400">
            No sessions booked yet.{' '}
            <a href="/therapists" className="text-teal-600 hover:underline">Find a therapist</a>
          </div>
        )}
      </div>
    </main>
  )
}
