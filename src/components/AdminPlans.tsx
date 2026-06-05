'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import NavBar from '@/components/NavBar'

const BILLING_TYPE_LABELS: Record<string, string> = {
  monthly: 'Monthly',
  quarterly: 'Quarterly',
  semi_annual: 'Semi-annual',
  annual: 'Annual',
  per_session: 'Per session',
  percentage: 'Commission %',
  free_trial: 'Free trial',
  free: 'Free',
}

export default function AdminPlans({
  plans,
  subscriptions,
}: {
  plans: any[]
  subscriptions: any[]
}) {
  const [list, setList] = useState(plans)
  const [saving, setSaving] = useState<string | null>(null)

  const toggleVisible = async (id: string, current: boolean) => {
    setSaving(id)
    const supabase = createClient()
    await supabase.from('platform_plans').update({ is_visible: !current }).eq('id', id)
    setList(l => l.map(p => p.id === id ? { ...p, is_visible: !current } : p))
    setSaving(null)
  }

  const toggleFeatured = async (id: string, current: boolean) => {
    setSaving(id)
    const supabase = createClient()
    await supabase.from('platform_plans').update({ is_featured: !current }).eq('id', id)
    setList(l => l.map(p => p.id === id ? { ...p, is_featured: !current } : p))
    setSaving(null)
  }

  const updatePrice = async (id: string, price: number) => {
    const supabase = createClient()
    await supabase.from('platform_plans').update({ price }).eq('id', id)
    setList(l => l.map(p => p.id === id ? { ...p, price } : p))
  }

  const updatePercentage = async (id: string, rate: number) => {
    const supabase = createClient()
    await supabase.from('platform_plans').update({ percentage_rate: rate }).eq('id', id)
    setList(l => l.map(p => p.id === id ? { ...p, percentage_rate: rate } : p))
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <NavBar role="admin" fullName="Admin" isAdmin={true} />
      <div className="max-w-5xl mx-auto px-8 py-10">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Platform billing plans</h2>
        <p className="text-gray-500 mb-8">
          Control which plans therapists can choose from. Toggle visibility to show/hide from therapists.
        </p>

        {/* Plans table */}
        <div className="bg-white rounded-xl shadow-sm overflow-hidden mb-10">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-6 py-3 text-gray-500 font-medium">Plan</th>
                <th className="text-left px-6 py-3 text-gray-500 font-medium">Type</th>
                <th className="text-left px-6 py-3 text-gray-500 font-medium">Price</th>
                <th className="text-left px-6 py-3 text-gray-500 font-medium">Subscribers</th>
                <th className="text-left px-6 py-3 text-gray-500 font-medium">Visible</th>
                <th className="text-left px-6 py-3 text-gray-500 font-medium">Featured</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {list.map(plan => {
                const subCount = subscriptions.filter(s => s.plan_id === plan.id).length
                return (
                  <tr key={plan.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <p className="font-medium text-gray-800">{plan.name}</p>
                      {plan.description && (
                        <p className="text-xs text-gray-400">{plan.description}</p>
                      )}
                    </td>
                    <td className="px-6 py-4 text-gray-600">
                      {BILLING_TYPE_LABELS[plan.billing_type]}
                    </td>
                    <td className="px-6 py-4">
                      {plan.billing_type === 'percentage' ? (
                        <div className="flex items-center gap-1">
                          <input type="number" min="0" max="50" step="0.5"
                            defaultValue={plan.percentage_rate}
                            onBlur={e => updatePercentage(plan.id, parseFloat(e.target.value))}
                            className="w-16 border border-gray-200 rounded px-2 py-1 text-sm" />
                          <span className="text-gray-500">%</span>
                        </div>
                      ) : plan.billing_type === 'free' || plan.billing_type === 'free_trial' ? (
                        <span className="text-green-600 font-medium">Free</span>
                      ) : (
                        <div className="flex items-center gap-1">
                          <span className="text-gray-500">£</span>
                          <input type="number" min="0"
                            defaultValue={plan.price}
                            onBlur={e => updatePrice(plan.id, parseFloat(e.target.value))}
                            className="w-20 border border-gray-200 rounded px-2 py-1 text-sm" />
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 text-gray-600">{subCount}</td>
                    <td className="px-6 py-4">
                      <button onClick={() => toggleVisible(plan.id, plan.is_visible)}
                        disabled={saving === plan.id}
                        className={`text-xs px-3 py-1 rounded-full font-medium transition ${
                          plan.is_visible
                            ? 'bg-teal-100 text-teal-700 hover:bg-teal-200'
                            : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                        }`}>
                        {plan.is_visible ? 'Visible' : 'Hidden'}
                      </button>
                    </td>
                    <td className="px-6 py-4">
                      <button onClick={() => toggleFeatured(plan.id, plan.is_featured)}
                        disabled={saving === plan.id}
                        className={`text-xs px-3 py-1 rounded-full font-medium transition ${
                          plan.is_featured
                            ? 'bg-amber-100 text-amber-700 hover:bg-amber-200'
                            : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                        }`}>
                        {plan.is_featured ? '★ Featured' : 'Not featured'}
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        {/* Subscriptions */}
        <h3 className="text-lg font-semibold text-gray-700 mb-4">
          Active subscriptions ({subscriptions.length})
        </h3>
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-6 py-3 text-gray-500 font-medium">Therapist</th>
                <th className="text-left px-6 py-3 text-gray-500 font-medium">Plan</th>
                <th className="text-left px-6 py-3 text-gray-500 font-medium">Status</th>
                <th className="text-left px-6 py-3 text-gray-500 font-medium">Since</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {subscriptions.map(sub => (
                <tr key={sub.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <p className="font-medium text-gray-800">{sub.profiles?.full_name}</p>
                    <p className="text-xs text-gray-400">{sub.profiles?.email}</p>
                  </td>
                  <td className="px-6 py-4 text-gray-600">{sub.plan?.name}</td>
                  <td className="px-6 py-4">
                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                      sub.status === 'active' ? 'bg-teal-100 text-teal-700' :
                      sub.status === 'trial' ? 'bg-blue-100 text-blue-700' :
                      'bg-red-100 text-red-700'
                    }`}>
                      {sub.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-500 text-xs">
                    {new Date(sub.created_at).toLocaleDateString('en-GB')}
                  </td>
                </tr>
              ))}
              {subscriptions.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-6 py-10 text-center text-gray-400">
                    No subscriptions yet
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