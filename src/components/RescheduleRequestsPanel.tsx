'use client'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'

export default function RescheduleRequestsPanel({
  therapistId,
  availability,
}: {
  therapistId: string
  availability: any[]
}) {
  const [requests, setRequests] = useState<any[]>([])

  useEffect(() => {
    const fetch = async () => {
      const supabase = createClient()
      const { data } = await supabase
        .from('reschedule_requests')
        .select(`
          *,
          session:sessions (
            scheduled_at,
            client_id,
            reschedule_count,
            client:profiles!sessions_client_id_fkey (full_name)
          )
        `)
        .eq('status', 'pending')
        .order('created_at', { ascending: false })
      setRequests(data || [])
    }
    fetch()
  }, [])

  const handleDecision = async (req: any, approved: boolean) => {
    const supabase = createClient()
    await supabase.from('reschedule_requests').update({
      status: approved ? 'approved' : 'rejected',
      reviewed_by: therapistId,
    }).eq('id', req.id)

    if (approved) {
      await supabase.from('sessions').update({
        scheduled_at: req.new_scheduled_at,
        status: 'confirmed',
        reschedule_count: (req.session?.reschedule_count || 0) + 1,
        original_scheduled_at: req.session?.scheduled_at,
      }).eq('id', req.session_id)
    }

    setRequests(r => r.filter(x => x.id !== req.id))
  }

  if (requests.length === 0) return null

  return (
    <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6">
      <h3 className="text-sm font-semibold text-blue-700 mb-3">
        Reschedule requests ({requests.length})
      </h3>
      <div className="space-y-3">
        {requests.map(req => (
          <div key={req.id} className="bg-white rounded-lg p-3">
            <p className="text-sm text-gray-700">
              <span className="font-medium">{req.session?.client?.full_name}</span> wants to reschedule from{' '}
              <span className="font-medium">
                {new Date(req.session?.scheduled_at).toLocaleDateString('en-GB', {
                  weekday: 'short', day: 'numeric', month: 'short',
                  hour: '2-digit', minute: '2-digit'
                })}
              </span>{' '}to{' '}
              <span className="font-medium">
                {new Date(req.new_scheduled_at).toLocaleDateString('en-GB', {
                  weekday: 'short', day: 'numeric', month: 'short',
                  hour: '2-digit', minute: '2-digit'
                })}
              </span>
            </p>
            {req.reason && (
              <p className="text-xs text-gray-500 mt-1 italic">"{req.reason}"</p>
            )}
            <div className="flex gap-2 mt-2">
              <button
                onClick={() => handleDecision(req, true)}
                className="text-xs px-3 py-1.5 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition">
                Approve
              </button>
              <button
                onClick={() => handleDecision(req, false)}
                className="text-xs px-3 py-1.5 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition">
                Decline
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}