'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import NavBar from '@/components/NavBar'

export default function AdminPolicy({ policy, adminId }: { policy: any, adminId: string }) {
  const [fullRefundDays, setFullRefundDays] = useState(Math.floor((policy?.full_refund_hours || 168) / 24))
  const [partialRefundDays, setPartialRefundDays] = useState(Math.floor((policy?.partial_refund_hours || 72) / 24))
  const [partialPct, setPartialPct] = useState(policy?.partial_refund_percentage || 50)
  const [noRefundHours, setNoRefundHours] = useState(policy?.no_refund_hours || 24)
  const [allowReschedule, setAllowReschedule] = useState(policy?.allow_reschedule ?? true)
  const [maxReschedules, setMaxReschedules] = useState(policy?.max_reschedules || 3)
  const [rescheduleNotice, setRescheduleNotice] = useState(policy?.reschedule_hours_notice || 24)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const handleSave = async () => {
    setSaving(true)
    const supabase = createClient()
    await supabase.from('cancellation_policies').update({
      full_refund_hours: fullRefundDays * 24,
      partial_refund_hours: partialRefundDays * 24,
      partial_refund_percentage: partialPct,
      no_refund_hours: noRefundHours,
      allow_reschedule: allowReschedule,
      max_reschedules: maxReschedules,
      reschedule_hours_notice: rescheduleNotice,
      updated_by: adminId,
      updated_at: new Date().toISOString(),
    }).eq('id', policy.id)
    setSaved(true)
    setSaving(false)
    setTimeout(() => setSaved(false), 3000)
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <NavBar role="admin" fullName="Admin" isAdmin={true} />
      <div className="max-w-2xl mx-auto px-8 py-10">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Cancellation & reschedule policy</h2>
        <p className="text-gray-500 mb-8">
          These rules apply to all bookings on the platform. Clients see this policy before confirming.
        </p>

        <div className="space-y-6">

          {/* Refund tiers */}
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <h3 className="font-semibold text-gray-800 mb-4">Refund tiers</h3>

            <div className="space-y-4">
              <div className="flex items-center gap-4 p-3 bg-green-50 rounded-lg">
                <div className="w-3 h-3 rounded-full bg-green-500 shrink-0" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-700">Full refund</p>
                  <p className="text-xs text-gray-500">100% refund if cancelled with more than this many days notice</p>
                </div>
                <div className="flex items-center gap-2">
                  <input type="number" min="1" max="30" value={fullRefundDays}
                    onChange={e => setFullRefundDays(parseInt(e.target.value))}
                    className="w-16 border border-gray-200 rounded-lg px-2 py-1 text-sm text-center focus:outline-none focus:ring-2 focus:ring-teal-500" />
                  <span className="text-sm text-gray-500">days</span>
                </div>
              </div>

              <div className="flex items-center gap-4 p-3 bg-amber-50 rounded-lg">
                <div className="w-3 h-3 rounded-full bg-amber-500 shrink-0" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-700">Partial refund</p>
                  <p className="text-xs text-gray-500">Partial refund if cancelled between {partialRefundDays} days and {Math.floor(noRefundHours/24)} days notice</p>
                </div>
                <div className="flex items-center gap-2">
                  <input type="number" min="1" max={fullRefundDays} value={partialRefundDays}
                    onChange={e => setPartialRefundDays(parseInt(e.target.value))}
                    className="w-16 border border-gray-200 rounded-lg px-2 py-1 text-sm text-center focus:outline-none focus:ring-2 focus:ring-teal-500" />
                  <span className="text-sm text-gray-500">days,</span>
                  <input type="number" min="1" max="99" value={partialPct}
                    onChange={e => setPartialPct(parseInt(e.target.value))}
                    className="w-16 border border-gray-200 rounded-lg px-2 py-1 text-sm text-center focus:outline-none focus:ring-2 focus:ring-teal-500" />
                  <span className="text-sm text-gray-500">%</span>
                </div>
              </div>

              <div className="flex items-center gap-4 p-3 bg-red-50 rounded-lg">
                <div className="w-3 h-3 rounded-full bg-red-500 shrink-0" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-700">No refund</p>
                  <p className="text-xs text-gray-500">No refund if cancelled within this many hours of session</p>
                </div>
                <div className="flex items-center gap-2">
                  <input type="number" min="1" max="72" value={noRefundHours}
                    onChange={e => setNoRefundHours(parseInt(e.target.value))}
                    className="w-16 border border-gray-200 rounded-lg px-2 py-1 text-sm text-center focus:outline-none focus:ring-2 focus:ring-teal-500" />
                  <span className="text-sm text-gray-500">hours</span>
                </div>
              </div>
            </div>

            {/* Preview */}
            <div className="mt-4 p-3 bg-gray-50 rounded-lg">
              <p className="text-xs font-medium text-gray-500 mb-1">Policy preview (shown to clients):</p>
              <p className="text-xs text-gray-600">
                Cancel <strong>{fullRefundDays}+ days</strong> before → full refund ·{' '}
                Cancel <strong>{partialRefundDays}–{fullRefundDays} days</strong> before → {partialPct}% refund ·{' '}
                Cancel within <strong>{noRefundHours} hours</strong> → no refund
              </p>
            </div>
          </div>

          {/* Reschedule policy */}
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <h3 className="font-semibold text-gray-800 mb-4">Reschedule policy</h3>

            <div className="space-y-4">
              <label className="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" checked={allowReschedule}
                  onChange={e => setAllowReschedule(e.target.checked)}
                  className="w-4 h-4 text-teal-600 rounded" />
                <span className="text-sm text-gray-700">Allow clients to request reschedules</span>
              </label>

              {allowReschedule && (
                <>
                  <div className="flex items-center gap-4">
                    <label className="text-sm text-gray-700 flex-1">
                      Maximum reschedules per booking
                    </label>
                    <div className="flex items-center gap-2">
                      <input type="number" min="1" max="10" value={maxReschedules}
                        onChange={e => setMaxReschedules(parseInt(e.target.value))}
                        className="w-16 border border-gray-200 rounded-lg px-2 py-1 text-sm text-center focus:outline-none focus:ring-2 focus:ring-teal-500" />
                      <span className="text-sm text-gray-500">times</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <label className="text-sm text-gray-700 flex-1">
                      Minimum notice for reschedule request
                    </label>
                    <div className="flex items-center gap-2">
                      <input type="number" min="1" max="168" value={rescheduleNotice}
                        onChange={e => setRescheduleNotice(parseInt(e.target.value))}
                        className="w-16 border border-gray-200 rounded-lg px-2 py-1 text-sm text-center focus:outline-none focus:ring-2 focus:ring-teal-500" />
                      <span className="text-sm text-gray-500">hours</span>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>

          <button onClick={handleSave} disabled={saving}
            className="w-full bg-teal-600 text-white py-3 rounded-xl font-medium hover:bg-teal-700 transition disabled:opacity-50">
            {saving ? 'Saving...' : saved ? '✓ Saved!' : 'Save policy'}
          </button>
        </div>
      </div>
    </main>
  )
}