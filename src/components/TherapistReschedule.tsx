'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'

export default function TherapistReschedule({
  sessionId,
  therapistId,
}: {
  sessionId: string
  therapistId: string
}) {
  const [showForm, setShowForm] = useState(false)
  const [newDate, setNewDate] = useState('')
  const [newTime, setNewTime] = useState('')
  const [reason, setReason] = useState('')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')

  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate() + 1)
  const minDate = tomorrow.toLocaleDateString('en-CA')
  const maxDate = new Date(Date.now() + 730 * 24 * 60 * 60 * 1000).toLocaleDateString('en-CA')

  const handleSubmit = async () => {
    if (!newDate || !newTime) { setError('Please select a date and time'); return }
    setSaving(true)
    setError('')
    const supabase = createClient()
    const newDateTime = new Date(`${newDate}T${newTime}:00`)

    // Therapist can reschedule directly — no approval needed
    const { data: session } = await supabase
      .from('sessions').select('scheduled_at, reschedule_count').eq('id', sessionId).single()

    const { error } = await supabase.from('sessions').update({
      scheduled_at: newDateTime.toISOString(),
      reschedule_count: (session?.reschedule_count || 0) + 1,
      original_scheduled_at: session?.scheduled_at,
      status: 'confirmed',
    }).eq('id', sessionId)

    if (error) { setError('Failed to reschedule.'); setSaving(false); return }
    setSaved(true)
    setSaving(false)
  }

  if (saved) {
    return <p className="text-xs text-teal-600 mt-1">✓ Session rescheduled</p>
  }

  if (!showForm) {
    return (
      <button onClick={() => setShowForm(true)}
        className="text-sm px-3 py-1.5 border border-gray-200 text-gray-600 rounded-lg hover:bg-gray-50 transition">
        📅 Reschedule
      </button>
    )
  }

  return (
    <div className="mt-3 p-4 bg-blue-50 border border-blue-200 rounded-xl">
      <h4 className="text-sm font-medium text-gray-700 mb-3">Reschedule to a new time</h4>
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
          <label className="block text-xs text-gray-500 mb-1">Reason (optional — shown to client)</label>
          <textarea value={reason} onChange={e => setReason(e.target.value)}
            rows={2} placeholder="e.g. Scheduling conflict, please accept my apologies..."
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
        </div>
        {error && <p className="text-red-500 text-xs">{error}</p>}
        <div className="flex gap-2">
          <button onClick={handleSubmit} disabled={saving}
            className="flex-1 bg-teal-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-teal-700 transition disabled:opacity-50">
            {saving ? 'Saving...' : 'Confirm reschedule'}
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