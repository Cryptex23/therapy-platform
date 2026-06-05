import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import NavBar from '@/components/NavBar'

export default async function AdminSessionsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: admin } = await supabase
    .from('admins').select('id').eq('id', user.id).single()
  if (!admin) redirect('/dashboard')

  const { data: sessions } = await supabase
    .from('sessions')
    .select(`
      *,
      therapist:profiles!sessions_therapist_id_fkey (
        full_name,
        email
      ),
      client:profiles!sessions_client_id_fkey (
        full_name,
        email
      )
    `)
    .order('scheduled_at', { ascending: false })

  const statusStyles: Record<string, string> = {
    pending: 'bg-amber-100 text-amber-700',
    confirmed: 'bg-teal-100 text-teal-700',
    cancelled: 'bg-red-100 text-red-700',
    completed: 'bg-gray-100 text-gray-600',
    rescheduled: 'bg-blue-100 text-blue-700',
  }

  const total = sessions?.length || 0
  const completed = sessions?.filter(s => s.status === 'completed').length || 0
  const upcoming = sessions?.filter(s =>
    ['pending', 'confirmed'].includes(s.status) &&
    new Date(s.scheduled_at) > new Date()
  ).length || 0
  const cancelled = sessions?.filter(s => s.status === 'cancelled').length || 0

  return (
    <main className="min-h-screen bg-gray-50">
      <NavBar role="admin" fullName="Admin" isAdmin={true} />
      <div className="max-w-6xl mx-auto px-8 py-10">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">All sessions</h2>
        <p className="text-gray-500 mb-8">Every session booked across the platform</p>

        <div className="grid grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total sessions', value: total, color: 'text-gray-800' },
            { label: 'Upcoming', value: upcoming, color: 'text-teal-600' },
            { label: 'Completed', value: completed, color: 'text-blue-600' },
            { label: 'Cancelled', value: cancelled, color: 'text-red-500' },
          ].map(s => (
            <div key={s.label} className="bg-white rounded-xl p-5 shadow-sm">
              <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
              <p className="text-sm text-gray-500 mt-1">{s.label}</p>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-6 py-3 text-gray-500 font-medium">Date & time</th>
                <th className="text-left px-6 py-3 text-gray-500 font-medium">Therapist</th>
                <th className="text-left px-6 py-3 text-gray-500 font-medium">Client</th>
                <th className="text-left px-6 py-3 text-gray-500 font-medium">Status</th>
                <th className="text-left px-6 py-3 text-gray-500 font-medium">Duration</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {(sessions || []).map((s: any) => (
                <tr key={s.id} className="hover:bg-gray-50 transition">
                  <td className="px-6 py-4">
                    <p className="font-medium text-gray-700">
                      {new Date(s.scheduled_at).toLocaleDateString('en-GB', {
                        day: 'numeric', month: 'short', year: 'numeric'
                      })}
                    </p>
                    <p className="text-xs text-gray-400">
                      {new Date(s.scheduled_at).toLocaleTimeString('en-GB', {
                        hour: '2-digit', minute: '2-digit'
                      })}
                    </p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-gray-800">{s.therapist?.full_name || '—'}</p>
                    <p className="text-xs text-gray-400">{s.therapist?.email}</p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-gray-800">{s.client?.full_name || '—'}</p>
                    <p className="text-xs text-gray-400">{s.client?.email}</p>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${statusStyles[s.status]}`}>
                      {s.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-500">
                    {s.duration_minutes} mins
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {(!sessions || sessions.length === 0) && (
            <div className="text-center py-16 text-gray-400">
              No sessions yet
            </div>
          )}
        </div>
      </div>
    </main>
  )
}