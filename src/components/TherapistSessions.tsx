'use client'
import SupportBanner from '@/components/SupportBanner'
import RescheduleRequestsPanel from '@/components/RescheduleRequestsPanel'
import TherapistReschedule from '@/components/TherapistReschedule'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { formatDateInTimezone, formatTimeInTimezone, getTimezoneAbbr } from '@/lib/timezone'
import NavBar from '@/components/NavBar'
import ChangeRequestsPanel from '@/components/ChangeRequestsPanel'
import StripeConnectSection from '@/components/StripeConnectSection'

const STATUS_STYLES: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-700',
  confirmed: 'bg-teal-100 text-teal-700',
  cancelled: 'bg-red-100 text-red-700',
  completed: 'bg-gray-100 text-gray-600',
  rescheduled: 'bg-blue-100 text-blue-700',
}

// ── Moved outside parent to prevent remount on state change ───────────────────
function SessionCard({
  s,
  profile,
  loading,
  creatingRoom,
  switchingMode,
  onUpdateStatus,
  onConfirmWithMode,
  onConfirmDirectPayment,
  onCreateVideoRoom,
  onSetSwitchingMode,
  onSwitchMode,
}: {
  s: any
  profile: any
  loading: string | null
  creatingRoom: string | null
  switchingMode: string | null
  onUpdateStatus: (id: string, status: string) => void
  onConfirmWithMode: (id: string, mode: 'online' | 'in_person') => void
  onConfirmDirectPayment: (id: string) => void
  onCreateVideoRoom: (s: any) => void
  onSetSwitchingMode: (id: string | null) => void
  onSwitchMode: (id: string, mode: 'online' | 'in_person') => void
}) {
  const isOnline = s.session_type === 'online' || !s.session_type
  const hasRoom = !!s.whereby_host_room_url

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm">
      {/* Header */}
      <div className="flex justify-between items-start mb-3">
        <div>
          <h3 className="font-semibold text-gray-800">
            {s.profiles?.full_name || 'Client'}
          </h3>
          <p className="text-sm text-gray-500">{s.profiles?.email}</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap justify-end">
          {/* Session type badge */}
          <span className={`text-xs px-2 py-1 rounded-full font-medium ${
            isOnline ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'
          }`}>
            {isOnline ? '🎥 Online' : '🏢 In person'}
          </span>

          {/* Payment method badge */}
          {s.payment_method === 'direct' && (
            <span className="text-xs px-2 py-1 rounded-full font-medium bg-amber-100 text-amber-700">
              Direct pay
            </span>
          )}
          {s.payment_method === 'direct' && s.payment_status === 'direct_confirmed' && (
            <span className="text-xs px-2 py-1 rounded-full font-medium bg-green-100 text-green-700">
              Payment confirmed
            </span>
          )}

          {/* Status badge */}
          <span className={`text-xs px-2 py-1 rounded-full font-medium ${STATUS_STYLES[s.status]}`}>
            {s.status}
          </span>
        </div>
      </div>

      {/* Date/time */}
      <div className="bg-gray-50 rounded-lg p-3 mb-3 text-sm">
        <p className="font-medium text-gray-700">
          {formatDateInTimezone(s.scheduled_at, Intl.DateTimeFormat().resolvedOptions().timeZone)}
        </p>
        <p className="text-gray-500">
          {formatTimeInTimezone(s.scheduled_at, Intl.DateTimeFormat().resolvedOptions().timeZone)}{' '}
          ({getTimezoneAbbr(Intl.DateTimeFormat().resolvedOptions().timeZone)}) — {s.duration_minutes} minutes
        </p>
      </div>

      {/* Client note */}
      {s.notes && (
        <p className="text-sm text-gray-600 mb-3 italic">
          Client note: "{s.notes}"
        </p>
      )}

      {/* Direct payment confirmation banner */}
      {s.status === 'pending' && s.payment_method === 'direct' && (
        <div className="mb-3 bg-amber-50 border border-amber-200 rounded-lg p-3">
          <p className="text-xs font-medium text-amber-700 mb-2">
            💰 Client has selected direct payment
          </p>
          <p className="text-xs text-amber-600 mb-3">
            Once you have received payment from the client, confirm below to accept the booking.
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => onConfirmDirectPayment(s.id)}
              disabled={loading === s.id}
              className="text-sm px-3 py-1.5 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition disabled:opacity-50">
              ✓ Payment received — confirm booking
            </button>
            <button
              type="button"
              onClick={() => onUpdateStatus(s.id, 'cancelled')}
              disabled={loading === s.id}
              className="text-sm px-3 py-1.5 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition disabled:opacity-50">
              Decline
            </button>
          </div>
        </div>
      )}

      {/* Pending (non-direct) — confirm with mode choice */}
      {s.status === 'pending' && s.payment_method !== 'direct' && new Date(s.scheduled_at) > new Date() && (
        <div className="mb-3">
          <p className="text-xs font-medium text-gray-500 mb-2">Accept as:</p>
          <div className="flex gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => onConfirmWithMode(s.id, 'online')}
              disabled={loading === s.id}
              className="text-sm px-3 py-1.5 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition disabled:opacity-50">
              {loading === s.id ? 'Saving...' : '🎥 Accept — online'}
            </button>
            <button
              type="button"
              onClick={() => onConfirmWithMode(s.id, 'in_person')}
              disabled={loading === s.id}
              className="text-sm px-3 py-1.5 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition disabled:opacity-50">
              {loading === s.id ? 'Saving...' : '🏢 Accept — in person'}
            </button>
            <button
              type="button"
              onClick={() => onUpdateStatus(s.id, 'cancelled')}
              disabled={loading === s.id}
              className="text-sm px-3 py-1.5 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition disabled:opacity-50">
              Decline
            </button>
          </div>
        </div>
      )}

      {/* Confirmed session actions */}
      {s.status === 'confirmed' && new Date(s.scheduled_at) > new Date() && (
        <div className="space-y-3">
          <div className="flex gap-2 flex-wrap">
            {/* Video room button */}
            {isOnline && (
              hasRoom ? (
                <a
                  href={`/session/${s.id}`}
                  style={{ backgroundColor: '#16a34a', color: 'white', padding: '6px 12px', borderRadius: '8px', fontSize: '14px', fontWeight: '500', textDecoration: 'none', display: 'inline-block' }}>
                  🎥 Join video session
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => onCreateVideoRoom(s)}
                  disabled={creatingRoom === s.id}
                  className="text-sm px-3 py-1.5 bg-blue-600 text-white border border-blue-700 rounded-lg hover:bg-blue-700 transition disabled:opacity-50">
                  {creatingRoom === s.id ? 'Setting up...' : '🎥 Create video room'}
                </button>
              )
            )}

            {s.status === 'confirmed' && s.session_type === 'online' && s.whereby_room_url && (
              <span className="text-xs text-teal-500">auto-confirmed</span>
            )}

            {/* Mark complete */}
            <button
              type="button"
              onClick={() => onUpdateStatus(s.id, 'completed')}
              disabled={loading === s.id}
              className="text-sm px-3 py-1.5 bg-gray-700 text-white rounded-lg hover:bg-gray-900 transition disabled:opacity-50 font-medium">
              Mark complete
            </button>

            {/* Cancel */}
            <button
              type="button"
              onClick={() => onUpdateStatus(s.id, 'cancelled')}
              disabled={loading === s.id}
              className="text-sm px-3 py-1.5 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition disabled:opacity-50">
              Cancel
            </button>

            {/* Switch mode */}
            <button
              type="button"
              onClick={() => onSetSwitchingMode(switchingMode === s.id ? null : s.id)}
              className="text-sm px-3 py-1.5 border border-gray-200 text-gray-600 rounded-lg hover:bg-gray-50 transition">
              Switch to {isOnline ? 'in person' : 'online'}
            </button>

            <TherapistReschedule sessionId={s.id} therapistId={profile?.id} />
          </div>

          {/* Mode switch confirmation */}
          {switchingMode === s.id && (
            <div className="bg-white border border-gray-200 rounded-lg p-3 shadow-sm">
              <p className="text-sm font-medium text-gray-700 mb-3">
                Switch this session to {isOnline ? '🏢 in person' : '🎥 online'}?
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => onSwitchMode(s.id, isOnline ? 'in_person' : 'online')}
                  className="text-sm px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition font-medium">
                  Yes, switch
                </button>
                <button
                  type="button"
                  onClick={() => onSetSwitchingMode(null)}
                  className="text-sm px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition font-medium">
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* Quick links */}
          <div className="flex gap-3 pt-1 border-t border-gray-50">
            <a href={`/therapist/clients/${s.client_id}`} className="text-xs text-teal-600 hover:underline">
              View client profile →
            </a>
            <a href="/therapist/notes" className="text-xs text-teal-600 hover:underline">
              Open notes →
            </a>
          </div>
        </div>
      )}

      {/* Past/completed session links */}
      {(s.status === 'completed' || new Date(s.scheduled_at) < new Date()) && (
        <div className="flex gap-3 mt-2 pt-2 border-t border-gray-50">
          <a href={`/therapist/clients/${s.client_id}`} className="text-xs text-teal-600 hover:underline">
            View client profile →
          </a>
          <a href="/therapist/notes" className="text-xs text-teal-600 hover:underline">
            View notes →
          </a>
        </div>
      )}
    </div>
  )
}
// ─────────────────────────────────────────────────────────────────────────────

export default function TherapistSessions({ sessions, profile }: { sessions: any[], profile?: any }) {
  const [list, setList] = useState(sessions)
  const [loading, setLoading] = useState<string | null>(null)
  const [creatingRoom, setCreatingRoom] = useState<string | null>(null)
  const [switchingMode, setSwitchingMode] = useState<string | null>(null)

  const updateStatus = async (id: string, status: string) => {
    setLoading(id)
    const supabase = createClient()
    await supabase.from('sessions').update({ status }).eq('id', id)
    setList(l => l.map(s => s.id === id ? { ...s, status } : s))
    setLoading(null)
  }

  const confirmWithMode = async (id: string, mode: 'online' | 'in_person') => {
    setLoading(id)
    const supabase = createClient()
    await supabase.from('sessions').update({ status: 'confirmed', session_type: mode }).eq('id', id)
    setList(l => l.map(s => s.id === id ? { ...s, status: 'confirmed', session_type: mode } : s))
    await fetch('/api/reminders/confirm', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId: id }),
    })
    setLoading(null)
  }

  const confirmDirectPayment = async (id: string) => {
    setLoading(id)
    const supabase = createClient()
    await supabase.from('sessions').update({
      payment_status: 'direct_confirmed',
      direct_payment_confirmed_at: new Date().toISOString(),
      status: 'confirmed',
    }).eq('id', id)
    setList(l => l.map(s => s.id === id
      ? { ...s, payment_status: 'direct_confirmed', status: 'confirmed' }
      : s
    ))
    setLoading(null)
  }

  const switchMode = async (id: string, newMode: 'online' | 'in_person') => {
    setSwitchingMode(null)
    const supabase = createClient()
    await supabase.from('sessions').update({ session_type: newMode }).eq('id', id)
    setList(l => l.map(s => s.id === id ? { ...s, session_type: newMode } : s))
  }

  const createVideoRoom = async (s: any) => {
    setCreatingRoom(s.id)
    try {
      const response = await fetch('/api/whereby/create-room', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId: s.id,
          scheduledAt: s.scheduled_at,
          durationMinutes: s.duration_minutes,
        }),
      })
      const data = await response.json()
      if (data.error) {
        alert(`Failed to create room: ${data.error} — ${data.details || ''}`)
        setCreatingRoom(null)
        return
      }
      if (data.hostRoomUrl) {
        setList(l => l.map(sess =>
          sess.id === s.id
            ? { ...sess, whereby_host_room_url: data.hostRoomUrl, whereby_room_url: data.roomUrl }
            : sess
        ))
      }
    } catch (err) {
      alert('Network error creating room. Please try again.')
    }
    setCreatingRoom(null)
  }

  const upcoming = list.filter(s =>
    ['pending', 'confirmed'].includes(s.status) &&
    new Date(s.scheduled_at) > new Date()
  )
  const past = list.filter(s =>
    s.status === 'completed' || new Date(s.scheduled_at) < new Date()
  )
  const cancelled = list.filter(s => s.status === 'cancelled')

  const cardProps = {
    profile,
    loading,
    creatingRoom,
    switchingMode,
    onUpdateStatus: updateStatus,
    onConfirmWithMode: confirmWithMode,
    onConfirmDirectPayment: confirmDirectPayment,
    onCreateVideoRoom: createVideoRoom,
    onSetSwitchingMode: setSwitchingMode,
    onSwitchMode: switchMode,
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <NavBar role="therapist" fullName={profile?.full_name || ''} avatarUrl={profile?.avatar_url} />

      <div className="max-w-3xl mx-auto px-8 py-10">
        <h2 className="text-2xl font-bold text-gray-800 mb-8">My sessions</h2>

        {profile?.id && <ChangeRequestsPanel therapistId={profile.id} />}
        {profile?.id && <RescheduleRequestsPanel therapistId={profile.id} availability={[]} />}

        {upcoming.length > 0 && (
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-gray-700 mb-4">
              Upcoming ({upcoming.length})
            </h3>
            <div className="space-y-4">
              {upcoming.map(s => <SessionCard key={s.id} s={s} {...cardProps} />)}
            </div>
            <SupportBanner />
          </div>
        )}

        {cancelled.length > 0 && (
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-gray-700 mb-4">
              Cancelled ({cancelled.length})
            </h3>
            <div className="space-y-4">
              {cancelled.map(s => <SessionCard key={s.id} s={s} {...cardProps} />)}
            </div>
          </div>
        )}

        {past.length > 0 && (
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-gray-700 mb-4">
              Past ({past.length})
            </h3>
            <div className="space-y-4">
              {past.map(s => <SessionCard key={s.id} s={s} {...cardProps} />)}
            </div>
          </div>
        )}

        {list.length === 0 && (
          <div className="text-center py-16 text-gray-400">
            No sessions yet
          </div>
        )}
      </div>
    </main>
  )
}