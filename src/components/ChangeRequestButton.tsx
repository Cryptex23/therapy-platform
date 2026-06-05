'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'

export default function ChangeRequestButton({
  sessionId,
  currentType,
  clientId,
}: {
  sessionId: string
  currentType: string
  clientId: string
}) {
  const [showForm, setShowForm] = useState(false)
  const [reason, setReason] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [saving, setSaving] = useState(false)

  const requestedType = currentType === 'online' ? 'in_person' : 'online'

  const handleSubmit = async () => {
    if (!reason.trim()) return
    setSaving(true)
    const supabase = createClient()
    await supabase.from('session_change_requests').insert({
      session_id: sessionId,
      requested_by: clientId,
      change_type: 'format_change',
      requested_session_type: requestedType,
      reason,
      status: 'pending',
    })
    setSubmitted(true)
    setSaving(false)
  }

  if (submitted) {
    return (
      <p className="text-xs text-teal-600 mt-2">
        Change request submitted — awaiting therapist approval.
      </p>
    )
  }

  if (!showForm) {
    return (
      <button
        onClick={() => setShowForm(true)}
        className="text-xs text-gray-400 hover:text-gray-600 mt-2 transition">
        Request to switch to {requestedType === 'online' ? 'online' : 'in-person'}
      </button>
    )
  }

  return (
    <div className="mt-3 p-3 bg-gray-50 rounded-lg">
      <p className="text-xs font-medium text-gray-700 mb-2">
        Request to switch to {requestedType === 'online' ? 'online' : 'in-person'}
      </p>
      <textarea
        value={reason}
        onChange={e => setReason(e.target.value)}
        placeholder="Reason for the change request..."
        rows={2}
        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs mb-2 focus:outline-none focus:ring-2 focus:ring-teal-500"
      />
      <div className="flex gap-2">
        <button
          onClick={handleSubmit}
          disabled={saving || !reason.trim()}
          className="text-xs px-3 py-1.5 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition disabled:opacity-50">
          {saving ? 'Sending...' : 'Send request'}
        </button>
        <button
          onClick={() => setShowForm(false)}
          className="text-xs px-3 py-1.5 border border-gray-200 rounded-lg hover:bg-gray-50 transition">
          Cancel
        </button>
      </div>
    </div>
  )
}