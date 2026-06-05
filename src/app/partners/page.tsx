import { createClient } from '@/lib/supabase/server'
import AffiliatePartners from '@/components/AffiliatePartners'

export default async function PartnersPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: partners } = await supabase
    .from('affiliate_partners')
    .select('*')
    .eq('is_active', true)
    .order('display_order')

  const { data: profile } = user
    ? await supabase.from('profiles').select('*').eq('id', user.id).single()
    : { data: null }

  return <AffiliatePartners partners={partners || []} profile={profile} />
}