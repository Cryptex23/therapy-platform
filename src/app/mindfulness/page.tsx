import { createClient } from '@/lib/supabase/server'
import MindfulnessPlayer from '@/components/MindfulnessPlayer'

export default async function MindfulnessPage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()

  const { data: categories } = await supabase
    .from('mindfulness_categories')
    .select('*')
    .order('sort_order', { ascending: true })

  const { data: tracks } = await supabase
    .from('mindfulness_tracks')
    .select('*')
    .eq('is_published', true)
    .order('sort_order', { ascending: true })

  return (
    <MindfulnessPlayer
      categories={categories || []}
      tracks={tracks || []}
      isLoggedIn={!!user}
    />
  )
}
