import Stripe from 'stripe'

export function getStripe() {
  return new Stripe(process.env.STRIPE_SECRET_KEY!, {
    apiVersion: '2026-04-22.dahlia',
  })
}

// Platform fee per session in pence (£5 = 500)
export const PLATFORM_FEE_PENCE = parseInt(process.env.STRIPE_PLATFORM_FEE_PER_SESSION || '500')

// Plan caps in pence per period
export const PLAN_CAPS: Record<string, number> = {
  free: 0,
  free_trial: 0,
  monthly: 5000,      // £50/month cap
  quarterly: 12500,   // £125/quarter cap
  semi_annual: 22500, // £225/6 months cap
  annual: 40000,      // £400/year cap
  per_session: 0,     // no cap — charged per session
  percentage: 0,      // handled differently
}

export function getPeriodDates(planType: string): { start: Date; end: Date } {
  const now = new Date()
  const start = new Date(now.getFullYear(), now.getMonth(), 1)
  let end: Date

  switch (planType) {
    case 'quarterly':
      end = new Date(start)
      end.setMonth(end.getMonth() + 3)
      break
    case 'semi_annual':
      end = new Date(start)
      end.setMonth(end.getMonth() + 6)
      break
    case 'annual':
      end = new Date(start.getFullYear(), 0, 1)
      end = new Date(end.getFullYear() + 1, 0, 1)
      break
    default: // monthly
      end = new Date(start)
      end.setMonth(end.getMonth() + 1)
  }

  return { start, end }
}

export async function calculatePlatformFee(
  therapistId: string,
  planType: string,
  supabase: any
): Promise<number> {
  // Free plans — no platform fee
  if (planType === 'free' || planType === 'free_trial') return 0

  const cap = PLAN_CAPS[planType]

  // Per session with no cap
  if (cap === 0 && planType === 'per_session') return PLATFORM_FEE_PENCE

  const { start, end } = getPeriodDates(planType)
  const startStr = start.toISOString().split('T')[0]
  const endStr = end.toISOString().split('T')[0]

  // Get current period fee tracking
  const { data: tracking } = await supabase
    .from('platform_fee_tracking')
    .select('fees_collected, fee_cap')
    .eq('therapist_id', therapistId)
    .eq('period_start', startStr)
    .single()

  const collected = tracking?.fees_collected || 0
  const effectiveCap = tracking?.fee_cap || cap

  // Already hit cap — no fee
  if (collected >= effectiveCap) return 0

  // Edge case: partial fee to hit cap exactly
  const remaining = effectiveCap - collected
  if (remaining < PLATFORM_FEE_PENCE) return remaining

  return PLATFORM_FEE_PENCE
}

export async function recordPlatformFee(
  therapistId: string,
  planType: string,
  feeCharged: number,
  supabase: any
): Promise<void> {
  if (feeCharged === 0) return

  const { start, end } = getPeriodDates(planType)
  const startStr = start.toISOString().split('T')[0]
  const endStr = end.toISOString().split('T')[0]
  const cap = PLAN_CAPS[planType]

  // Upsert fee tracking record
  const { data: existing } = await supabase
    .from('platform_fee_tracking')
    .select('id, fees_collected')
    .eq('therapist_id', therapistId)
    .eq('period_start', startStr)
    .single()

  if (existing) {
    await supabase
      .from('platform_fee_tracking')
      .update({
        fees_collected: existing.fees_collected + feeCharged,
        updated_at: new Date().toISOString(),
      })
      .eq('id', existing.id)
  } else {
    await supabase
      .from('platform_fee_tracking')
      .insert({
        therapist_id: therapistId,
        period_start: startStr,
        period_end: endStr,
        fees_collected: feeCharged,
        fee_cap: cap,
        plan_type: planType,
      })
  }
}