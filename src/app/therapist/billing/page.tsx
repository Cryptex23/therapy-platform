import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import TherapistBilling from '@/components/TherapistBilling'

export default async function TherapistBillingPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles').select('*').eq('id', user.id).single()
  if (profile?.role !== 'therapist') redirect('/dashboard')

  const { data: plans } = await supabase
    .from('platform_plans')
    .select('*')
    .eq('is_visible', true)
    .order('display_order')

  const { data: subscription } = await supabase
    .from('therapist_subscriptions')
    .select('*, plan:platform_plans(*)')
    .eq('therapist_id', user.id)
    .single()

  // Get session count for commission calculation
  const { data: sessions } = await supabase
    .from('sessions')
    .select('id')
    .eq('therapist_id', user.id)
    .eq('status', 'completed')

  return (
    <TherapistBilling
      profile={profile}
      plans={plans || []}
      currentSubscription={subscription}
      completedSessions={sessions?.length || 0}
    />
  )
}