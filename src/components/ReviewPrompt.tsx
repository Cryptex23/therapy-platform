'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'

function StarPicker({ rating, onChange }: { rating: number, onChange: (r: number) => void }) {
  const [hovered, setHovered] = useState<number | null>(null)

  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map(star => (
        <div key={star} className="flex">
          {/* Left half = star - 0.5 */}
          <button
            type="button"
            onMouseEnter={() => setHovered(star - 0.5)}
            onMouseLeave={() => setHovered(null)}
            onClick={() => onChange(star - 0.5)}
            className="w-4 overflow-hidden text-2xl leading-none transition"
            style={{ color: (hovered ?? rating) >= star - 0.5 ? '#f59e0b' : '#e5e7eb' }}>
            ★
          </button>
          {/* Right half = star */}
          <button
            type="button"
            onMouseEnter={() => setHovered(star)}
            onMouseLeave={() => setHovered(null)}
            onClick={() => onChange(star)}
            className="w-4 overflow-hidden text-2xl leading-none transition"
            style={{ color: (hovered ?? rating) >= star ? '#f59e0b' : '#e5e7eb' }}>
            ★
          </button>
        </div>
      ))}
      {rating > 0 && (
        <span className="text-sm text-gray-500 ml-2">{rating}/5</span>
      )}
    </div>
  )
}

export default function ReviewPrompt({
  therapistId,
  therapistName,
  clientId,
}: {
  therapistId: string
  therapistName: string
  clientId: string
}) {
  const [rating, setRating] = useState(0)
  const [content, setContent] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [saving, setSaving] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async () => {
    if (rating === 0) return
    setSaving(true)
    setError('')
    const supabase = createClient()
    const { error } = await supabase.from('reviews').insert({
      client_id: clientId,
      therapist_id: therapistId,
      rating,
      content,
      status: 'pending',
    })
    if (error) {
      setError('You have already submitted a review for this therapist.')
      setSaving(false)
      return
    }
    setSubmitted(true)
    setSaving(false)
  }

  if (submitted) {
    return (
      <div className="p-4 bg-teal-50 border border-teal-200 rounded-xl text-sm text-teal-700">
        Thank you for your review of {therapistName} — it will appear on their profile once approved.
      </div>
    )
  }

  if (!showForm) {
    return (
      <button
        onClick={() => setShowForm(true)}
        className="text-sm text-teal-600 border border-teal-200 px-3 py-1.5 rounded-lg hover:bg-teal-50 transition">
        Review {therapistName}
      </button>
    )
  }

  return (
    <div className="p-4 bg-gray-50 rounded-xl border border-gray-200">
      <p className="text-sm font-medium text-gray-700 mb-1">
        Review {therapistName}
      </p>

      {/* Anonymity notice */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
        <p className="text-xs text-blue-700 font-medium mb-0.5">Your identity is protected</p>
        <p className="text-xs text-blue-600">
          Your name will not be shown on your review. It will appear as
          "Review left by a client — name kept private for confidentiality."
          Only platform administrators can see who wrote each review.
        </p>
      </div>

      <StarPicker rating={rating} onChange={setRating} />

      <textarea
        value={content}
        onChange={e => setContent(e.target.value)}
        placeholder="Share your experience (optional)..."
        rows={3}
        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mt-3 mb-3 focus:outline-none focus:ring-2 focus:ring-teal-500"
      />
      {error && <p className="text-red-500 text-xs mb-3">{error}</p>}
      <div className="flex gap-2">
        <button
          onClick={handleSubmit}
          disabled={rating === 0 || saving}
          className="text-sm px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition disabled:opacity-50">
          {saving ? 'Submitting...' : 'Submit review'}
        </button>
        <button
          onClick={() => setShowForm(false)}
          className="text-sm px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition">
          Cancel
        </button>
      </div>
    </div>
  )
}