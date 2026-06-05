'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import NavBar from '@/components/NavBar'
import StripeConnectSection from '@/components/StripeConnectSection'

const BILLING_LABELS: Record<string, string> = {
  monthly: '/month',
  quarterly: '/quarter',
  semi_annual: '/6 months',
  annual: '/year',
  per_session: '/session',
  percentage: '% per session',
  free_trial: ' — free trial',
  free: ' — free',
}

const BILLING_PERIODS: Record<string, number> = {
  monthly: 1,
  quarterly: 3,
  semi_annual: 6,
  annual: 12,
}

export default function TherapistBilling({
  profile,
  plans,
  currentSubscription,
  completedSessions,
}: {
  profile: any
  plans: any[]
  currentSubscription: any
  completedSessions: number
}) {
  const [selected, setSelected] = useState<string | null>(currentSubscription?.plan_id || null)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const handleSelect = async (planId: string) => {
    setSelected(planId)
    setSaving(true)
    const supabase = createClient()

    const plan = plans.find(p => p.id === planId)
    const now = new Date()
    let trialEnds = null
    let periodEnds = null

    if (plan?.billing_type === 'free_trial') {
      trialEnds = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000).toISOString()
    }

    const months = BILLING_PERIODS[plan?.billing_type] || 1
    periodEnds = new Date(now.getTime() + months * 30 * 24 * 60 * 60 * 1000).toISOString()

    await supabase.from('therapist_subscriptions').upsert({
      therapist_id: profile.id,
      plan_id: planId,
      status: plan?.billing_type === 'free_trial' ? 'trial' : 'active',
      trial_ends_at: trialEnds,
      current_period_ends_at: periodEnds,
    }, { onConflict: 'therapist_id' })

    setSaved(true)
    setSaving(false)
    setTimeout(() => setSaved(false), 3000)
  }

  const featured = plans.filter(p => p.is_featured)
  const others = plans.filter(p => !p.is_featured)

  const PlanCard = ({ plan }: { plan: any }) => {
    const isCurrentPlan = currentSubscription?.plan_id === plan.id
    const isSelected = selected === plan.id
    const perSession = plan.billing_type in BILLING_PERIODS && plan.price
      ? (plan.price / (BILLING_PERIODS[plan.billing_type] * 4)).toFixed(0)
      : null

    return (
      <div className={`bg-white rounded-xl p-5 shadow-sm border-2 transition ${
        isCurrentPlan ? 'border-teal-500' :
        isSelected ? 'border-teal-300' :
        'border-transparent hover:border-gray-200'
      }`}>
        {plan.is_featured && (
          <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full font-medium mb-2 inline-block">
            ★ Recommended
          </span>
        )}
        {isCurrentPlan && (
          <span className="text-xs bg-teal-100 text-teal-700 px-2 py-0.5 rounded-full font-medium mb-2 inline-block ml-1">
            Current plan
          </span>
        )}
        <h3 className="font-semibold text-gray-800 mt-1">{plan.name}</h3>
        {plan.description && (
          <p className="text-xs text-gray-500 mt-0.5 mb-2">{plan.description}</p>
        )}
        <div className="my-3">
          {plan.billing_type === 'percentage' ? (
            <p className="text-2xl font-bold text-gray-800">
              {plan.percentage_rate}%
              <span className="text-sm font-normal text-gray-500"> per session fee</span>
            </p>
          ) : plan.billing_type === 'free' || plan.billing_type === 'free_trial' ? (
            <p className="text-2xl font-bold text-green-600">
              Free
              {plan.billing_type === 'free_trial' && (
                <span className="text-sm font-normal text-gray-500"> for 30 days</span>
              )}
            </p>
          ) : (
            <>
              <p className="text-2xl font-bold text-gray-800">
                £{plan.price}
                <span className="text-sm font-normal text-gray-500">{BILLING_LABELS[plan.billing_type]}</span>
              </p>
              {perSession && (
                <p className="text-xs text-teal-600 mt-0.5">
                  ≈ £{perSession}/session (based on 4 sessions/week)
                </p>
              )}
              {plan.billing_type in BILLING_PERIODS && plan.price && (
                <p className="text-xs text-gray-400 mt-0.5">
                  £{(plan.price / BILLING_PERIODS[plan.billing_type]).toFixed(0)}/month equivalent
                </p>
              )}
            </>
          )}
        </div>
        <button
          onClick={() => handleSelect(plan.id)}
          disabled={saving || isCurrentPlan}
          className={`w-full py-2 rounded-lg text-sm font-medium transition disabled:opacity-50 ${
            isCurrentPlan
              ? 'bg-teal-100 text-teal-700 cursor-default'
              : 'bg-teal-600 text-white hover:bg-teal-700'
          }`}>
          {isCurrentPlan ? 'Current plan' : saving && selected === plan.id ? 'Selecting...' : 'Choose this plan'}
        </button>
      </div>
    )
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <NavBar role="therapist" fullName={profile.full_name || profile.email} avatarUrl={profile.avatar_url} />
      {/* Stripe Connect section */}
      <StripeConnectSection therapistId={profile.id} />
      <div className="max-w-4xl mx-auto px-8 py-10">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Platform billing</h2>
        <p className="text-gray-500 mb-2">
          Choose how you pay for your TherapyConnect listing.
        </p>
        {saved && (
          <div className="bg-teal-50 border border-teal-200 rounded-xl p-3 mb-6 text-sm text-teal-700">
            ✓ Plan updated. Payment will be collected when Stripe is connected.
          </div>
        )}

        {/* Current plan summary */}
        {currentSubscription && (
          <div className="bg-white rounded-xl p-4 shadow-sm mb-8 flex items-center gap-4">
            <div className="w-10 h-10 bg-teal-100 rounded-full flex items-center justify-center">
              <span className="text-teal-600 text-lg">✓</span>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-700">
                Current plan: <span className="text-teal-700">{currentSubscription.plan?.name}</span>
              </p>
              <p className="text-xs text-gray-400">
                Status: {currentSubscription.status} ·
                {completedSessions} completed sessions on platform
              </p>
            </div>
          </div>
        )}

        {featured.length > 0 && (
          <>
            <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide mb-3">Recommended</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              {featured.map(plan => <PlanCard key={plan.id} plan={plan} />)}
            </div>
          </>
        )}

        <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide mb-3">All plans</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {others.map(plan => <PlanCard key={plan.id} plan={plan} />)}
        </div>

        <p className="text-xs text-gray-400 text-center mt-8">
          Payments will be activated when Stripe is connected. Plan selection is saved now.
        </p>
      </div>
    </main>
  )
}