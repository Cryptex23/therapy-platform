'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import VideoRoom from '@/components/VideoRoom'

export default function SessionRoom({
  session,
  profile,
  isTherapist,
}: {
  session: any
  profile: any
  isTherapist: boolean
}) {
  const router = useRouter()
  const [roomUrl, setRoomUrl] = useState<string | null>(
    isTherapist ? session.whereby_host_room_url : session.whereby_room_url
  )
  const [creating, setCreating] = useState(false)
  const [error, setError] = useState('')
  const [inSession, setInSession] = useState(false)

  const createRoom = async () => {
    setCreating(true)
    setError('')
    const response = await fetch('/api/whereby/create-room', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sessionId: session.id,
        scheduledAt: session.scheduled_at,
        durationMinutes: session.duration_minutes,
      }),
    })
    const data = await response.json()
    if (data.error) {
      setError('Failed to create video room. Please try again.')
      setCreating(false)
      return
    }
    setRoomUrl(isTherapist ? data.hostRoomUrl : data.roomUrl)
    setCreating(false)
  }

  const handleLeave = async () => {
    if (isTherapist) {
      // Mark session as completed when therapist leaves
      const supabase = createClient()
      await supabase
        .from('sessions')
        .update({ status: 'completed' })
        .eq('id', session.id)
    }
    router.push('/dashboard')
  }

  if (inSession && roomUrl) {
    return (
      <VideoRoom
        roomUrl={roomUrl}
        isHost={isTherapist}
        displayName={profile.full_name || profile.email}
        onLeave={handleLeave}
      />
    )
  }

  const sessionDate = new Date(session.scheduled_at)
  const now = new Date()
  const minutesUntil = Math.floor((sessionDate.getTime() - now.getTime()) / 60000)
  const canJoin = minutesUntil <= 10 // Allow joining 10 mins early

  return (
    <main className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="bg-white rounded-2xl p-8 max-w-md w-full shadow-sm">
        <h2 className="text-xl font-bold text-gray-800 mb-1">Session room</h2>
        <p className="text-gray-500 text-sm mb-6">
          {isTherapist
            ? `Session with ${session.client?.full_name}`
            : `Session with ${session.therapist?.full_name}`}
        </p>

        <div className="bg-gray-50 rounded-xl p-4 mb-6">
          <p className="text-sm font-medium text-gray-700">
            {sessionDate.toLocaleDateString('en-GB', {
              weekday: 'long', day: 'numeric', month: 'long'
            })}
          </p>
          <p className="text-sm text-gray-500">
            {sessionDate.toLocaleTimeString('en-GB', {
              hour: '2-digit', minute: '2-digit'
            })} — {session.duration_minutes} minutes
          </p>
          {minutesUntil > 0 && (
            <p className="text-xs text-amber-600 mt-1">
              Starts in {minutesUntil > 60
                ? `${Math.floor(minutesUntil / 60)}h ${minutesUntil % 60}m`
                : `${minutesUntil} minutes`}
            </p>
          )}
        </div>

        {error && <p className="text-red-500 text-sm mb-4">{error}</p>}

        {!roomUrl && isTherapist && (
          <button
            onClick={createRoom}
            disabled={creating}
            className="w-full bg-teal-600 text-white py-3 rounded-xl font-medium hover:bg-teal-700 transition disabled:opacity-50 mb-3">
            {creating ? 'Setting up room...' : 'Create video room'}
          </button>
        )}

        {!roomUrl && !isTherapist && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-4">
            <p className="text-sm text-amber-700">
              Waiting for your therapist to set up the video room.
              Please refresh this page shortly before your session.
            </p>
          </div>
        )}

        {roomUrl && (
          <button
            onClick={() => setInSession(true)}
            disabled={!canJoin}
            className="w-full bg-teal-600 text-white py-3 rounded-xl font-medium hover:bg-teal-700 transition disabled:opacity-50 mb-3">
            {canJoin ? 'Join video session' : `Available 10 mins before (${minutesUntil} mins away)`}
          </button>
        )}

        <button
          onClick={() => router.push('/dashboard')}
          className="w-full border border-gray-200 py-2.5 rounded-xl text-sm text-gray-500 hover:bg-gray-50 transition">
          Back to dashboard
        </button>
      </div>
    </main>
  )
}