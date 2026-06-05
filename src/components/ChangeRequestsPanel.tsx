'use client'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'

export default function ChangeRequestsPanel({ therapistId }: { therapistId: string }) {
  const [requests, setRequests] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchRequests = async () => {
      const supabase = createClient()
      const { data } = await supabase
        .from('session_change_requests')
        .select(`
          *,
          session:sessions (
            scheduled_at,
            session_type,
            client:profiles!sessions_client_id_fkey (full_name)
          )
        `)
        .eq('status', 'pending')
        .order('created_at', { ascending: false })
      setRequests(data || [])
      setLoading(false)
    }
    fetchRequests()
  }, [])

  const handleDecision = async (id: string, status: 'approved' | 'rejected', sessionId: string, newType?: string) => {
    const supabase = createClient()
    await supabase.from('session_change_requests').update({ status }).eq('id', id)
    if (status === 'approved' && newType) {
      await supabase.from('sessions').update({ session_type: newType }).eq('id', sessionId)
    }
    setRequests(r => r.filter(req => req.id !== id))
  }

  if (loading || requests.length === 0) return null

  return (
    <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6">
      <h3 className="text-sm font-semibold text-amber-700 mb-3">
        Pending change requests ({requests.length})
      </h3>
      <div className="space-y-3">
        {requests.map(req => (
          <div key={req.id} className="bg-white rounded-lg p-3">
            <p className="text-sm text-gray-700">
              <span className="font-medium">{req.session?.client?.full_name}</span> wants to switch from{' '}
              <span className="font-medium">{req.session?.session_type}</span> to{' '}
              <span className="font-medium">{req.requested_session_type}</span>
            </p>
            {req.reason && (
              <p className="text-xs text-gray-500 mt-1 italic">"{req.reason}"</p>
            )}
            <div className="flex gap-2 mt-2">
              <button
                onClick={() => handleDecision(req.id, 'approved', req.session_id, req.requested_session_type)}
                className="text-xs px-3 py-1.5 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition">
                Approve
              </button>
              <button
                onClick={() => handleDecision(req.id, 'rejected', req.session_id)}
                className="text-xs px-3 py-1.5 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition">
                Reject
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}