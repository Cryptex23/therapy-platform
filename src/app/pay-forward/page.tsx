import { createClient } from '@/lib/supabase/server'
import PayForwardPage from '@/components/PayForwardPage'

export default async function PayForward() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: profile } = user
    ? await supabase.from('profiles').select('*').eq('id', user.id).single()
    : { data: null }

  const { data: fund } = await supabase
    .from('pay_forward_fund')
    .select('amount_pence')

  const totalFund = (fund || []).reduce((sum: number, f: any) => sum + f.amount_pence, 0)

  const { data: contributions } = await supabase
    .from('pay_forward_fund')
    .select('amount_pence, message, is_anonymous, created_at, donor:profiles(full_name)')
    .order('created_at', { ascending: false })
    .limit(10)

  return (
    <PayForwardPage
      profile={profile}
      totalFundPence={totalFund}
      contributions={contributions || []}
      user={user}
    />
  )
}