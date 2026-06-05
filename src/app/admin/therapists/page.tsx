import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import NavBar from '@/components/NavBar'
import Link from 'next/link'

export default async function AdminTherapistsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: admin } = await supabase
    .from('admins').select('id').eq('id', user.id).single()
  if (!admin) redirect('/dashboard')

  const { data: therapists } = await supabase
    .from('therapists')
    .select(`
      *,
      profiles (
        id,
        full_name,
        email,
        avatar_url,
        created_at
      )
    `)
    .order('status')

  // Get session counts per therapist
  const { data: sessions } = await supabase
    .from('sessions')
    .select('therapist_id, status')

  const sessionCounts = (sessions || []).reduce((acc: any, s) => {
    if (!acc[s.therapist_id]) acc[s.therapist_id] = { total: 0, completed: 0 }
    acc[s.therapist_id].total++
    if (s.status === 'completed') acc[s.therapist_id].completed++
    return acc
  }, {})

  const statusStyles: Record<string, string> = {
    pending: 'bg-amber-100 text-amber-700',
    approved: 'bg-teal-100 text-teal-700',
    rejected: 'bg-red-100 text-red-700',
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <NavBar role="admin" fullName="Admin" isAdmin={true} />
      <div className="max-w-5xl mx-auto px-8 py-10">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">All therapists</h2>
        <p className="text-gray-500 mb-8">Full overview of every therapist on the platform</p>

        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-6 py-3 text-gray-500 font-medium">Therapist</th>
                <th className="text-left px-6 py-3 text-gray-500 font-medium">Status</th>
                <th className="text-left px-6 py-3 text-gray-500 font-medium">Rate</th>
                <th className="text-left px-6 py-3 text-gray-500 font-medium">Sessions</th>
                <th className="text-left px-6 py-3 text-gray-500 font-medium">Completed</th>
                <th className="text-left px-6 py-3 text-gray-500 font-medium">Joined</th>
                <th className="px-6 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {(therapists || []).map((t: any) => (
                <tr key={t.id} className="hover:bg-gray-50 transition">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      {t.profiles?.avatar_url ? (
                        <img src={t.profiles.avatar_url} alt=""
                          className="w-8 h-8 rounded-full object-cover" />
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-teal-100 flex items-center justify-center">
                          <span className="text-xs text-teal-600 font-medium">
                            {t.profiles?.full_name?.[0] || '?'}
                          </span>
                        </div>
                      )}
                      <div>
                        <p className="font-medium text-gray-800">
                          {t.profiles?.full_name || 'No name'}
                        </p>
                        <p className="text-xs text-gray-400">{t.profiles?.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${statusStyles[t.status]}`}>
                      {t.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-600">
                    {t.hourly_rate ? `£${t.hourly_rate}` : '—'}
                  </td>
                  <td className="px-6 py-4 text-gray-600">
                    {sessionCounts[t.id]?.total || 0}
                  </td>
                  <td className="px-6 py-4 text-gray-600">
                    {sessionCounts[t.id]?.completed || 0}
                  </td>
                  <td className="px-6 py-4 text-gray-400 text-xs">
                    {t.profiles?.created_at
                      ? new Date(t.profiles.created_at).toLocaleDateString('en-GB')
                      : '—'}
                  </td>
                  <td className="px-6 py-4">
                    <Link href={`/admin/therapists/${t.profiles?.id}`}
                      className="text-teal-600 hover:underline text-xs">
                      View →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  )
}