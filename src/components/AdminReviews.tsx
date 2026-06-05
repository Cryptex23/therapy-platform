'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import NavBar from '@/components/NavBar'

export default function AdminReviews({ reviews }: { reviews: any[] }) {
  const [list, setList] = useState(reviews)
  const [loading, setLoading] = useState<string | null>(null)

  const updateStatus = async (id: string, status: 'approved' | 'rejected') => {
    setLoading(id)
    const supabase = createClient()
    await supabase.from('reviews').update({ status }).eq('id', id)
    setList(l => l.map(r => r.id === id ? { ...r, status } : r))
    setLoading(null)
  }

const stars = (rating: number) => {
  const full = Math.floor(rating)
  const half = rating % 1 >= 0.5
  return (
    <span className="text-amber-400">
      {'★'.repeat(full)}
      {half ? '½' : ''}
      {'☆'.repeat(5 - full - (half ? 1 : 0))}
    </span>
  )
}

  const statusStyles: Record<string, string> = {
    pending: 'bg-amber-100 text-amber-700',
    approved: 'bg-teal-100 text-teal-700',
    rejected: 'bg-red-100 text-red-700',
  }

  const pending = list.filter(r => r.status === 'pending')
  const approved = list.filter(r => r.status === 'approved')
  const rejected = list.filter(r => r.status === 'rejected')

  const ReviewCard = ({ r }: { r: any }) => (
    <div className="bg-white rounded-xl p-6 shadow-sm">
      <div className="flex justify-between items-start mb-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-lg">{stars(r.rating)}</span>
            <span className="text-sm font-medium text-gray-700">{r.rating}/5</span>
          </div>
          <p className="text-sm text-gray-500">
            By <span className="font-medium">{r.client?.full_name || r.client?.email}</span>
            {' '}for <span className="font-medium">{r.therapist?.full_name}</span>
          </p>
          <p className="text-xs text-gray-400 mt-0.5">
            {new Date(r.created_at).toLocaleDateString('en-GB', {
              day: 'numeric', month: 'long', year: 'numeric'
            })}
          </p>
        </div>
        <span className={`text-xs px-2 py-1 rounded-full font-medium ${statusStyles[r.status]}`}>
          {r.status}
        </span>
      </div>

      {r.content && (
        <p className="text-sm text-gray-600 mb-4 italic">"{r.content}"</p>
      )}

      <div className="flex gap-2">
        {r.status !== 'approved' && (
          <button
            onClick={() => updateStatus(r.id, 'approved')}
            disabled={loading === r.id}
            className="text-sm px-3 py-1.5 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition disabled:opacity-50">
            {loading === r.id ? 'Saving...' : 'Approve'}
          </button>
        )}
        {r.status !== 'rejected' && (
          <button
            onClick={() => updateStatus(r.id, 'rejected')}
            disabled={loading === r.id}
            className="text-sm px-3 py-1.5 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition disabled:opacity-50">
            Reject
          </button>
        )}
      </div>
    </div>
  )

  return (
    <main className="min-h-screen bg-gray-50">
      <NavBar role="admin" fullName="Admin" isAdmin={true} />
      <div className="max-w-4xl mx-auto px-8 py-10">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Review moderation</h2>
        <p className="text-gray-500 mb-8">Approve or reject client reviews before they appear publicly.</p>

        <div className="grid grid-cols-3 gap-4 mb-8">
          {[
            { label: 'Pending', value: pending.length, color: 'text-amber-600' },
            { label: 'Approved', value: approved.length, color: 'text-teal-600' },
            { label: 'Rejected', value: rejected.length, color: 'text-red-500' },
          ].map(s => (
            <div key={s.label} className="bg-white rounded-xl p-5 shadow-sm">
              <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
              <p className="text-sm text-gray-500 mt-1">{s.label}</p>
            </div>
          ))}
        </div>

        {pending.length > 0 && (
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-gray-700 mb-4">Pending ({pending.length})</h3>
            <div className="space-y-4">{pending.map(r => <ReviewCard key={r.id} r={r} />)}</div>
          </div>
        )}
        {approved.length > 0 && (
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-gray-700 mb-4">Approved ({approved.length})</h3>
            <div className="space-y-4">{approved.map(r => <ReviewCard key={r.id} r={r} />)}</div>
          </div>
        )}
        {rejected.length > 0 && (
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-gray-700 mb-4">Rejected ({rejected.length})</h3>
            <div className="space-y-4">{rejected.map(r => <ReviewCard key={r.id} r={r} />)}</div>
          </div>
        )}
        {list.length === 0 && (
          <div className="text-center py-16 text-gray-400">No reviews yet</div>
        )}
      </div>
    </main>
  )
}