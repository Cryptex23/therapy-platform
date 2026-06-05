'use client'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'

export default function RescheduleRequest({
  session,
  clientId,
  availability,
  existingSessions,
  therapistTimezone,
  rescheduleCount,
  maxReschedules,
  rescheduleNoticeHours,
}: {
  session: any
  clientId: string
  availability: any[]
  existingSessions: any[]
  therapistTimezone: string
  rescheduleCount: number
  maxReschedules: number
  rescheduleNoticeHours: number
}) {
  const [showForm, setShowForm] = useState(false)
  const [newDate, setNewDate] = useState('')
  const [newTime, setNewTime] = useState('')
  const [reason, setReason] = useState('')
  const [saving, setSaving] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState('')

  const sessionDate = new Date(session.scheduled_at)
  const hoursUntil = (sessionDate.getTime() - Date.now()) / (1000 * 60 * 60)
  const canReschedule = hoursUntil >= rescheduleNoticeHours && rescheduleCount < maxReschedules && hoursUntil > 0

  const handleSubmit = async () => {
    if (!newDate || !newTime) { setError('Please select a date and time'); return }
    setSaving(true)
    setError('')
    const supabase = createClient()
    const newDateTime = new Date(`${newDate}T${newTime}:00`)
    const { error } = await supabase.from('reschedule_requests').insert({
      session_id: session.id,
      requested_by: clientId,
      new_scheduled_at: newDateTime.toISOString(),
      reason,
      status: 'pending',
    })
    if (error) { setError('Failed to submit request.'); setSaving(false); return }
    setSubmitted(true)
    setSaving(false)
  }

if (hoursUntil <= 0) return null

    if (!canReschedule) {
    return (
        <p className="text-xs text-gray-400 mt-2">
        {rescheduleCount >= maxReschedules
            ? `Maximum reschedules (${maxReschedules}) reached`
            : `Reschedule requires ${rescheduleNoticeHours}h notice`}
        </p>
    )
    }

  if (submitted) {
    return (
      <p className="text-xs text-teal-600 mt-2">
        ✓ Reschedule request submitted — awaiting therapist approval
      </p>
    )
  }

  if (!showForm) {
    return (
      <button onClick={() => setShowForm(true)}
        className="text-xs text-gray-500 hover:text-teal-600 mt-2 transition border border-gray-200 px-3 py-1.5 rounded-lg hover:border-teal-300">
        📅 Request reschedule
        {rescheduleCount > 0 && (
          <span className="ml-1 text-gray-400">({rescheduleCount}/{maxReschedules} used)</span>
        )}
      </button>
    )
  }

  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate() + 1)
  const minDate = tomorrow.toLocaleDateString('en-CA')
  const maxDate = new Date(Date.now() + 730 * 24 * 60 * 60 * 1000).toLocaleDateString('en-CA')

  return (
    <div className="mt-3 p-4 bg-blue-50 border border-blue-200 rounded-xl">
      <h4 className="text-sm font-medium text-gray-700 mb-3">Request a new time</h4>
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-gray-500 mb-1">New date</label>
            <input type="date" min={minDate} max={maxDate} value={newDate}
            onChange={e => setNewDate(e.target.value)}
            onClick={e => (e.target as HTMLInputElement).showPicker?.()}
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 cursor-pointer" />
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">New time</label>
            <input type="time" value={newTime}
              onChange={e => setNewTime(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
          </div>
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1">Reason (optional)</label>
          <textarea value={reason} onChange={e => setReason(e.target.value)}
            rows={2} placeholder="Why do you need to reschedule?"
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
        </div>
        {error && <p className="text-red-500 text-xs">{error}</p>}
        <div className="flex gap-2">
          <button onClick={handleSubmit} disabled={saving}
            className="flex-1 bg-teal-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-teal-700 transition disabled:opacity-50">
            {saving ? 'Submitting...' : 'Submit request'}
          </button>
          <button onClick={() => setShowForm(false)}
            className="flex-1 border border-gray-200 py-2 rounded-lg text-sm hover:bg-gray-50 transition">
            Cancel
          </button>
        </div>
      </div>
    </div>
  )
}