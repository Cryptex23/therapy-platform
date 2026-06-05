'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import NavBar from '@/components/NavBar'

type DiscountCode = {
  id: string
  code: string
  description: string | null
  discount_type: 'percentage' | 'fixed'
  discount_value: number
  max_uses: number | null
  per_client_limit: number
  current_uses: number
  valid_until: string | null
  is_active: boolean
}

export default function AdminDiscounts({
  codes,
  adminId,
}: {
  codes: DiscountCode[]
  adminId: string
}) {
  const [list, setList] = useState(codes)
  const [showForm, setShowForm] = useState(false)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({
    code: '',
    description: '',
    discount_type: 'percentage' as 'percentage' | 'fixed',
    discount_value: '',
    max_uses: '',
    per_client_limit: '1',
    valid_until: '',
  })

  const update = (field: string, value: string) =>
    setForm(f => ({ ...f, [field]: value }))

  const handleCreate = async () => {
    if (!form.code || !form.discount_value) return
    setSaving(true)
    const supabase = createClient()
    const { data } = await supabase
      .from('discount_codes')
      .insert({
        code: form.code.toUpperCase(),
        description: form.description || null,
        discount_type: form.discount_type,
        discount_value: parseFloat(form.discount_value),
        max_uses: form.max_uses ? parseInt(form.max_uses) : null,
        per_client_limit: parseInt(form.per_client_limit),
        valid_until: form.valid_until || null,
        created_by: adminId,
      })
      .select()
      .single()
    if (data) setList(l => [data, ...l])
    setForm({
      code: '', description: '', discount_type: 'percentage',
      discount_value: '', max_uses: '', per_client_limit: '1', valid_until: '',
    })
    setShowForm(false)
    setSaving(false)
  }

  const toggleActive = async (id: string, current: boolean) => {
    const supabase = createClient()
    await supabase.from('discount_codes').update({ is_active: !current }).eq('id', id)
    setList(l => l.map(c => c.id === id ? { ...c, is_active: !current } : c))
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <NavBar role="admin" fullName="Admin" isAdmin={true} />
      <div className="max-w-4xl mx-auto px-8 py-10">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">Discount codes</h2>
            <p className="text-gray-500 text-sm mt-1">Create and manage discount codes for clients</p>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-teal-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-teal-700 transition">
            + New code
          </button>
        </div>

        {/* Create form */}
        {showForm && (
          <div className="bg-white rounded-xl p-6 shadow-sm mb-6">
            <h3 className="font-semibold text-gray-700 mb-4">Create discount code</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Code</label>
                <input
                  value={form.code}
                  onChange={e => update('code', e.target.value.toUpperCase())}
                  placeholder="e.g. WELCOME20"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Description</label>
                <input
                  value={form.description}
                  onChange={e => update('description', e.target.value)}
                  placeholder="e.g. Welcome discount for new clients"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Discount type</label>
                <select
                  value={form.discount_type}
                  onChange={e => update('discount_type', e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500">
                  <option value="percentage">Percentage (%)</option>
                  <option value="fixed">Fixed amount (£)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">
                  {form.discount_type === 'percentage' ? 'Percentage off' : 'Amount off (£)'}
                </label>
                <input
                  type="number"
                  value={form.discount_value}
                  onChange={e => update('discount_value', e.target.value)}
                  placeholder={form.discount_type === 'percentage' ? 'e.g. 20' : 'e.g. 15'}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">
                  Max total uses <span className="text-gray-400">(leave blank for unlimited)</span>
                </label>
                <input
                  type="number"
                  value={form.max_uses}
                  onChange={e => update('max_uses', e.target.value)}
                  placeholder="e.g. 100"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">
                  Uses per client
                </label>
                <input
                  type="number"
                  value={form.per_client_limit}
                  onChange={e => update('per_client_limit', e.target.value)}
                  min="1"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
                <p className="text-xs text-gray-400 mt-1">How many times one client can use this code</p>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">
                  Valid until <span className="text-gray-400">(leave blank for no expiry)</span>
                </label>
                <input
                  type="date"
                  value={form.valid_until}
                  onChange={e => update('valid_until', e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
            </div>
            <div className="flex gap-3 mt-4">
              <button
                onClick={handleCreate}
                disabled={saving || !form.code || !form.discount_value}
                className="bg-teal-600 text-white px-6 py-2 rounded-lg text-sm font-medium hover:bg-teal-700 transition disabled:opacity-50">
                {saving ? 'Creating...' : 'Create code'}
              </button>
              <button
                onClick={() => setShowForm(false)}
                className="border border-gray-200 px-6 py-2 rounded-lg text-sm font-medium hover:bg-gray-50 transition">
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Codes table */}
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-6 py-3 text-gray-500 font-medium">Code</th>
                <th className="text-left px-6 py-3 text-gray-500 font-medium">Discount</th>
                <th className="text-left px-6 py-3 text-gray-500 font-medium">Uses</th>
                <th className="text-left px-6 py-3 text-gray-500 font-medium">Per client</th>
                <th className="text-left px-6 py-3 text-gray-500 font-medium">Expires</th>
                <th className="text-left px-6 py-3 text-gray-500 font-medium">Status</th>
                <th className="px-6 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {list.map(c => (
                <tr key={c.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <span className="font-mono font-medium text-gray-800 bg-gray-100 px-2 py-0.5 rounded">
                      {c.code}
                    </span>
                    {c.description && (
                      <p className="text-xs text-gray-400 mt-0.5">{c.description}</p>
                    )}
                  </td>
                  <td className="px-6 py-4 text-gray-700">
                    {c.discount_type === 'percentage'
                      ? `${c.discount_value}% off`
                      : `£${c.discount_value} off`}
                  </td>
                  <td className="px-6 py-4 text-gray-600">
                    {c.current_uses}{c.max_uses ? `/${c.max_uses}` : ''}
                  </td>
                  <td className="px-6 py-4 text-gray-600">
                    {c.per_client_limit}x
                  </td>
                  <td className="px-6 py-4 text-gray-500 text-xs">
                    {c.valid_until
                      ? new Date(c.valid_until).toLocaleDateString('en-GB')
                      : 'No expiry'}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                      c.is_active
                        ? 'bg-teal-100 text-teal-700'
                        : 'bg-gray-100 text-gray-500'
                    }`}>
                      {c.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => toggleActive(c.id, c.is_active)}
                      className="text-xs text-gray-400 hover:text-gray-700 transition">
                      {c.is_active ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
              {list.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-6 py-10 text-center text-gray-400">
                    No discount codes yet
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