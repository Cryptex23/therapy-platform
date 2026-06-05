import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import NavBar from '@/components/NavBar'

export default async function AdminRevenuePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: admin } = await supabase
    .from('admins').select('id').eq('id', user.id).single()
  if (!admin) redirect('/dashboard')

  // Get completed sessions with therapist rates
  const { data: sessions } = await supabase
    .from('sessions')
    .select(`
      *,
      therapist:profiles!sessions_therapist_id_fkey (full_name),
      client:profiles!sessions_client_id_fkey (full_name)
    `)
    .eq('status', 'completed')
    .order('scheduled_at', { ascending: false })

  const { data: therapists } = await supabase
    .from('therapists').select('id, hourly_rate')

  const rateMap = (therapists || []).reduce((acc: any, t) => {
    acc[t.id] = t.hourly_rate || 0
    return acc
  }, {})

  // Get all discount code uses
  const { data: discountUses } = await supabase
    .from('discount_code_uses')
    .select(`
      *,
      client:profiles!discount_code_uses_client_id_fkey (full_name),
      code:discount_codes (code, description)
    `)
    .order('used_at', { ascending: false })

  const totalDiscountGiven = (discountUses || []).reduce((sum, d) => sum + (d.amount_discounted || 0), 0)

  const sessionRows = (sessions || []).map(s => ({
    date: s.scheduled_at,
    therapist: s.therapist?.full_name || '—',
    client: s.client?.full_name || '—',
    grossAmount: rateMap[s.therapist_id] || 0,
    discount: 0,
    netAmount: rateMap[s.therapist_id] || 0,
  }))

  const totalRevenue = sessionRows.reduce((sum, s) => sum + s.netAmount, 0)
  const totalSessions = sessionRows.length

  return (
    <main className="min-h-screen bg-gray-50">
      <NavBar role="admin" fullName="Admin" isAdmin={true} />
      <div className="max-w-6xl mx-auto px-8 py-10">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Revenue overview</h2>
        <p className="text-gray-500 mb-2">Based on completed sessions and therapist rates.</p>
        <p className="text-xs text-amber-600 bg-amber-50 px-3 py-2 rounded-lg mb-8 inline-block">
          Live payment tracking connects in Phase 5 when Stripe is added
        </p>

        {/* Summary cards */}
        <div className="grid grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-xl p-5 shadow-sm">
            <p className="text-2xl font-bold text-teal-600">£{totalRevenue.toLocaleString()}</p>
            <p className="text-sm text-gray-500 mt-1">Total revenue</p>
          </div>
          <div className="bg-white rounded-xl p-5 shadow-sm">
            <p className="text-2xl font-bold text-teal-600">{totalSessions}</p>
            <p className="text-sm text-gray-500 mt-1">Completed sessions</p>
          </div>
          <div className="bg-white rounded-xl p-5 shadow-sm">
            <p className="text-2xl font-bold text-amber-500">£{totalDiscountGiven.toLocaleString()}</p>
            <p className="text-sm text-gray-500 mt-1">Total discounts given</p>
          </div>
          <div className="bg-white rounded-xl p-5 shadow-sm">
            <p className="text-2xl font-bold text-teal-600">
              £{totalSessions > 0 ? Math.round(totalRevenue / totalSessions) : 0}
            </p>
            <p className="text-sm text-gray-500 mt-1">Avg session value</p>
          </div>
        </div>

        {/* Session transactions table */}
        <h3 className="text-lg font-semibold text-gray-700 mb-4">Session transactions</h3>
        <div className="bg-white rounded-xl shadow-sm overflow-hidden mb-10">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-6 py-3 text-gray-500 font-medium">Date</th>
                <th className="text-left px-6 py-3 text-gray-500 font-medium">Therapist</th>
                <th className="text-left px-6 py-3 text-gray-500 font-medium">Client</th>
                <th className="text-left px-6 py-3 text-gray-500 font-medium">Gross</th>
                <th className="text-left px-6 py-3 text-gray-500 font-medium">Discount</th>
                <th className="text-left px-6 py-3 text-gray-500 font-medium">Net</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {sessionRows.map((row, i) => (
                <tr key={i} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-gray-600">
                    {new Date(row.date).toLocaleDateString('en-GB', {
                      day: 'numeric', month: 'short', year: 'numeric'
                    })}
                  </td>
                  <td className="px-6 py-4 text-gray-800 font-medium">{row.therapist}</td>
                  <td className="px-6 py-4 text-gray-600">{row.client}</td>
                  <td className="px-6 py-4 text-gray-600">£{row.grossAmount}</td>
                  <td className="px-6 py-4 text-amber-600">
                    {row.discount > 0 ? `-£${row.discount}` : '—'}
                  </td>
                  <td className="px-6 py-4 text-teal-600 font-medium">£{row.netAmount}</td>
                </tr>
              ))}
              {sessionRows.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-10 text-center text-gray-400">
                    No completed sessions yet
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Discount usage table */}
        <h3 className="text-lg font-semibold text-gray-700 mb-4">Discount code usage</h3>
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-6 py-3 text-gray-500 font-medium">Date</th>
                <th className="text-left px-6 py-3 text-gray-500 font-medium">Client</th>
                <th className="text-left px-6 py-3 text-gray-500 font-medium">Code</th>
                <th className="text-left px-6 py-3 text-gray-500 font-medium">Amount discounted</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {(discountUses || []).map((d: any) => (
                <tr key={d.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-gray-600">
                    {new Date(d.used_at).toLocaleDateString('en-GB', {
                      day: 'numeric', month: 'short', year: 'numeric'
                    })}
                  </td>
                  <td className="px-6 py-4 text-gray-800">{d.client?.full_name || '—'}</td>
                  <td className="px-6 py-4">
                    <span className="bg-amber-100 text-amber-700 px-2 py-0.5 rounded font-mono text-xs">
                      {d.code?.code}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-amber-600 font-medium">
                    -£{d.amount_discounted}
                  </td>
                </tr>
              ))}
              {(!discountUses || discountUses.length === 0) && (
                <tr>
                  <td colSpan={4} className="px-6 py-10 text-center text-gray-400">
                    No discount codes used yet
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  )
}