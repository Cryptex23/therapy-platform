import { createClient } from '@/lib/supabase/server'

export type PlatformSettings = {
  store_assessment_scores: boolean
  store_session_notes: boolean
  store_shared_notes: boolean
  tools_enabled: Record<string, boolean>
}

export async function getPlatformSettings(): Promise<PlatformSettings> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('platform_settings')
    .select('key, value')

  const map: Record<string, any> = {}
  ;(data || []).forEach(row => { map[row.key] = row.value })

  return {
    store_assessment_scores: map.store_assessment_scores === true || map.store_assessment_scores === 'true',
    store_session_notes: map.store_session_notes === true || map.store_session_notes === 'true',
    store_shared_notes: map.store_shared_notes === true || map.store_shared_notes === 'true',
    tools_enabled: map.tools_enabled || {},
  }
}