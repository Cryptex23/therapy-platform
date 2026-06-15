'use client'
import { useState } from 'react'
import NavBar from '@/components/NavBar'

export default function AdminRevenue({
  payments,
  payForwardFund,
  payForwardGrants,
  platformFeeTracking,
  subscriptions,
}: {
  payments: any[]
  payForwardFund: any[]
  payForwardGrants: any[]
  platformFeeTracking: any[]
  subscriptions: any[]
}) {
  const [activeTab, setActiveTab] = useState<'overview' | 'sessions' | 'cpd' | 'subscriptions' | 'payforward' | 'grants'>('overview')
  const [grantForm, setGrantForm] = useState({ recipient_email: '', amount: '', reason: '', session_id: '' })
  const [grantLoading, setGrantLoading] = useState(false)
  const [grantSuccess, setGrantSuccess] = useState(false)

  // Calculations
  const totalSessionRevenue = payments
    .filter(p => p.status === 'succeeded' && p.payment_provider !== 'cpd')
    .reduce((sum, p) => sum + (p.amount_platform_fee || 0), 0) / 100

  const totalCPDRevenue = payments
    .filter(p => p.status === 'succeeded' && p.metadata?.type === 'cpd_course')
    .reduce((sum, p) => sum + (p.amount_total || 0), 0) / 100

  const totalSubscriptionRevenue = subscriptions
    .filter(s => s.status === 'active' && s.amount_paid > 0)
    .reduce((sum, s) => sum + (s.amount_paid || 0), 0)

  const totalPayForward = payForwardFund
    .reduce((sum, f) => sum + (f.amount_pence || 0), 0) / 100

  const totalGranted = payForwardGrants
    .reduce((sum, g) => sum + (g.amount_pence || 0), 0) / 100

  const fundBalance = totalPayForward - totalGranted

  const handleIssueGrant = async () => {
    if (!grantForm.recipient_email || !grantForm.amount) return
    setGrantLoading(true)
    const res = await fetch('/api/admin/pay-forward/grant', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(grantForm),
    })
    if (res.ok) {
      setGrantSuccess(true)
      setGrantForm({ recipient_email: '', amount: '', reason: '', session_id: '' })
    }
    setGrantLoading(false)
  }

  const tabs = [
    { key: 'overview', label: 'Overview' },
    { key: 'sessions', label: `Sessions (${payments.length})` },
    { key: 'subscriptions', label: `Plans (${subscriptions.length})` },
    { key: 'payforward', label: `Pay Forward (£${fundBalance.toFixed(0)} left)` },
    { key: 'grants', label: `Grants (${payForwardGrants.length})` },
  ]

  return (
    <main className="min-h-screen bg-gray-50">
      <NavBar role="admin" fullName="Admin" isAdmin={true} />
      <div className="max-w-5xl mx-auto px-8 py-10">
        <h2 className="text-2xl font-bold text-gray-800 mb-8">Revenue & finance</h2>

        {/* Tabs */}
        <div className="flex rounded-xl overflow-hidden border border-gray-200 mb-6 overflow-x-auto">
          {tabs.map(tab => (
            <button key={tab.key}
              onClick={() => setActiveTab(tab.key as any)}
              className={`flex-1 py-2.5 text-sm font-medium transition whitespace-nowrap px-3 ${
                activeTab === tab.key ? 'bg-teal-600 text-white' : 'text-gray-500 hover:bg-gray-50'
              }`}>
              {tab.label}
            </button>
          ))}
        </div>

        {/* Overview */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: 'Session fees', value: `£${totalSessionRevenue.toFixed(2)}`, color: 'text-teal-600', note: `${payments.filter(p => p.status === 'succeeded').length} payments` },
                { label: 'CPD revenue', value: `£${totalCPDRevenue.toFixed(2)}`, color: 'text-blue-600', note: 'Course enrollments' },
                { label: 'Subscription revenue', value: `£${totalSubscriptionRevenue.toFixed(2)}`, color: 'text-purple-600', note: `${subscriptions.filter(s => s.status === 'active').length} active plans` },
                { label: 'Pay Forward fund', value: `£${fundBalance.toFixed(2)}`, color: 'text-green-600', note: `£${totalGranted.toFixed(0)} granted` },
              ].map(s => (
                <div key={s.label} className="bg-white rounded-xl p-5 shadow-sm">
                  <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
                  <p className="text-sm text-gray-500 mt-1">{s.label}</p>
                  <p className="text-xs text-gray-400">{s.note}</p>
                </div>
              ))}
            </div>

            {/* Total */}
            <div className="bg-white rounded-xl p-5 shadow-sm">
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-sm font-medium text-gray-500">Total platform revenue</p>
                  <p className="text-3xl font-bold text-gray-800">
                    £{(totalSessionRevenue + totalCPDRevenue + totalSubscriptionRevenue).toFixed(2)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-gray-400">Pay Forward is not revenue</p>
                  <p className="text-xs text-gray-400">(held in trust for clients)</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Sessions payments */}
        {activeTab === 'sessions' && (
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="text-left px-5 py-3 text-gray-500 font-medium">Date</th>
                  <th className="text-left px-5 py-3 text-gray-500 font-medium">Client</th>
                  <th className="text-left px-5 py-3 text-gray-500 font-medium">Therapist</th>
                  <th className="text-left px-5 py-3 text-gray-500 font-medium">Total</th>
                  <th className="text-left px-5 py-3 text-gray-500 font-medium">Platform fee</th>
                  <th className="text-left px-5 py-3 text-gray-500 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {payments.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-5 py-10 text-center text-gray-400">
                      No payments yet
                    </td>
                  </tr>
                ) : payments.map(p => (
                  <tr key={p.id} className="hover:bg-gray-50">
                    <td className="px-5 py-3 text-gray-600 text-xs">
                      {new Date(p.created_at).toLocaleDateString('en-GB')}
                    </td>
                    <td className="px-5 py-3">
                      <p className="font-medium text-gray-700">
                        {p.client?.full_name || 'Unknown'}
                      </p>
                    </td>
                    <td className="px-5 py-3 text-gray-600">
                      {p.therapist?.full_name || 'Unknown'}
                    </td>
                    <td className="px-5 py-3 font-medium text-gray-800">
                      £{(p.amount_total / 100).toFixed(2)}
                    </td>
                    <td className="px-5 py-3 text-teal-600 font-medium">
                      £{(p.amount_platform_fee / 100).toFixed(2)}
                    </td>
                    <td className="px-5 py-3">
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                        p.status === 'succeeded' ? 'bg-teal-100 text-teal-700' :
                        p.status === 'disputed' ? 'bg-red-100 text-red-700' :
                        p.status === 'refunded' ? 'bg-gray-100 text-gray-600' :
                        'bg-amber-100 text-amber-700'
                      }`}>
                        {p.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Subscriptions */}
        {activeTab === 'subscriptions' && (
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="text-left px-5 py-3 text-gray-500 font-medium">Therapist</th>
                  <th className="text-left px-5 py-3 text-gray-500 font-medium">Plan</th>
                  <th className="text-left px-5 py-3 text-gray-500 font-medium">Status</th>
                  <th className="text-left px-5 py-3 text-gray-500 font-medium">Since</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {subscriptions.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-5 py-10 text-center text-gray-400">
                      No subscriptions yet
                    </td>
                  </tr>
                ) : subscriptions.map(s => (
                  <tr key={s.id} className="hover:bg-gray-50">
                    <td className="px-5 py-3">
                      <p className="font-medium text-gray-700">{s.profiles?.full_name}</p>
                      <p className="text-xs text-gray-400">{s.profiles?.email}</p>
                    </td>
                    <td className="px-5 py-3 text-gray-600">{s.plan?.name}</td>
                    <td className="px-5 py-3">
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                        s.status === 'active' ? 'bg-teal-100 text-teal-700' :
                        s.status === 'trial' ? 'bg-blue-100 text-blue-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        {s.status}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-gray-500 text-xs">
                      {new Date(s.created_at).toLocaleDateString('en-GB')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pay Forward fund */}
        {activeTab === 'payforward' && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-4 mb-4">
              {[
                { label: 'Total contributed', value: `£${totalPayForward.toFixed(2)}`, color: 'text-green-600' },
                { label: 'Total granted', value: `£${totalGranted.toFixed(2)}`, color: 'text-blue-600' },
                { label: 'Available balance', value: `£${fundBalance.toFixed(2)}`, color: 'text-teal-600' },
              ].map(s => (
                <div key={s.label} className="bg-white rounded-xl p-5 shadow-sm text-center">
                  <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
                  <p className="text-sm text-gray-500 mt-1">{s.label}</p>
                </div>
              ))}
            </div>

            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
              <div className="px-5 py-3 bg-gray-50 border-b border-gray-100">
                <p className="text-sm font-medium text-gray-600">
                  All contributions ({payForwardFund.length})
                </p>
              </div>
              <div className="divide-y divide-gray-50">
                {payForwardFund.length === 0 ? (
                  <p className="px-5 py-10 text-center text-gray-400">No contributions yet</p>
                ) : payForwardFund.map(f => (
                  <div key={f.id} className="flex items-center px-5 py-3">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-700">
                        {f.is_anonymous ? 'Anonymous' : (f.donor?.full_name || 'Unknown')}
                      </p>
                      {f.message && (
                        <p className="text-xs text-gray-400 italic">"{f.message}"</p>
                      )}
                      <p className="text-xs text-gray-400">
                        {new Date(f.created_at).toLocaleDateString('en-GB')}
                      </p>
                    </div>
                    <span className="font-semibold text-green-600">
                      £{(f.amount_pence / 100).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Grants management */}
        {activeTab === 'grants' && (
          <div className="space-y-6">
            {/* Issue new grant */}
            <div className="bg-white rounded-xl p-6 shadow-sm">
              <h3 className="font-semibold text-gray-800 mb-4">Issue a grant</h3>
              <p className="text-xs text-gray-500 mb-4">
                Available balance: <strong className="text-teal-600">£{fundBalance.toFixed(2)}</strong>
              </p>

              {grantSuccess && (
                <div className="bg-teal-50 border border-teal-200 rounded-lg p-3 mb-4 text-sm text-teal-700">
                  ✓ Grant issued successfully
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">
                    Recipient email
                  </label>
                  <input
                    value={grantForm.recipient_email}
                    onChange={e => setGrantForm(f => ({ ...f, recipient_email: e.target.value }))}
                    placeholder="client@email.com"
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">
                    Amount (£)
                  </label>
                  <input
                    type="number"
                    value={grantForm.amount}
                    onChange={e => setGrantForm(f => ({ ...f, amount: e.target.value }))}
                    placeholder="e.g. 80"
                    max={fundBalance}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-medium text-gray-500 mb-1">
                    Reason / notes
                  </label>
                  <textarea
                    value={grantForm.reason}
                    onChange={e => setGrantForm(f => ({ ...f, reason: e.target.value }))}
                    rows={2}
                    placeholder="e.g. Application approved — unemployed, needs anxiety support"
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
              </div>
              <button
                onClick={handleIssueGrant}
                disabled={grantLoading || !grantForm.recipient_email || !grantForm.amount || parseFloat(grantForm.amount) > fundBalance}
                className="mt-4 bg-teal-600 text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-teal-700 transition disabled:opacity-50">
                {grantLoading ? 'Issuing...' : 'Issue grant'}
              </button>
              {parseFloat(grantForm.amount) > fundBalance && (
                <p className="text-xs text-red-500 mt-2">
                  Amount exceeds available balance
                </p>
              )}
            </div>

            {/* Grants history */}
            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
              <div className="px-5 py-3 bg-gray-50 border-b border-gray-100">
                <p className="text-sm font-medium text-gray-600">
                  Grants issued ({payForwardGrants.length})
                </p>
              </div>
              <div className="divide-y divide-gray-50">
                {payForwardGrants.length === 0 ? (
                  <p className="px-5 py-10 text-center text-gray-400">No grants issued yet</p>
                ) : payForwardGrants.map(g => (
                  <div key={g.id} className="flex items-center px-5 py-3">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-700">
                        {g.recipient?.full_name || g.recipient?.email || 'Unknown'}
                      </p>
                      {g.reason && (
                        <p className="text-xs text-gray-400">{g.reason}</p>
                      )}
                      <p className="text-xs text-gray-400">
                        {new Date(g.created_at).toLocaleDateString('en-GB')}
                      </p>
                    </div>
                    <span className="font-semibold text-blue-600">
                      £{(g.amount_pence / 100).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  )
}
