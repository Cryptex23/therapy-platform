import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import TaxDashboard from '@/components/TaxDashboard'

export default async function TaxPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles').select('*').eq('id', user.id).single()
  if (profile?.role !== 'therapist') redirect('/dashboard')

  const { data: therapist } = await supabase
    .from('therapists').select('*').eq('id', user.id).single()

  // Current tax year
  const now = new Date()
  const taxYear = now.getMonth() >= 3
    ? `${now.getFullYear()}-${now.getFullYear() + 1}`
    : `${now.getFullYear() - 1}-${now.getFullYear()}`

  const { data: expenses } = await supabase
    .from('expenses')
    .select('*, category:expense_categories(name, is_tax_deductible)')
    .eq('therapist_id', user.id)
    .order('date', { ascending: false })

  const { data: externalIncome } = await supabase
    .from('external_income')
    .select('*')
    .eq('therapist_id', user.id)
    .order('date', { ascending: false })

  const { data: categories } = await supabase
    .from('expense_categories')
    .select('*')
    .order('display_order')

  // Platform income from completed sessions
  const { data: sessions } = await supabase
    .from('sessions')
    .select('scheduled_at, duration_minutes')
    .eq('therapist_id', user.id)
    .eq('status', 'completed')

  const platformIncome = (sessions || []).reduce((sum, s) => {
    return sum + (therapist?.hourly_rate || 0)
  }, 0)

  return (
    <TaxDashboard
      profile={profile}
      therapist={therapist}
      expenses={expenses || []}
      externalIncome={externalIncome || []}
      categories={categories || []}
      platformIncome={platformIncome}
      currentTaxYear={taxYear}
      completedSessions={sessions || []}
    />
  )
}