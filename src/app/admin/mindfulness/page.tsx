import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import AdminMindfulness from '@/components/AdminMindfulness'
import NavBar from '@/components/NavBar'

export default async function AdminMindfulnessPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: admin } = await supabase
    .from('admins').select('id').eq('id', user.id).single()
  if (!admin) redirect('/dashboard')

  const { data: categories } = await supabase
    .from('mindfulness_categories')
    .select('*')
    .order('sort_order', { ascending: true })

  const { data: tracks } = await supabase
    .from('mindfulness_tracks')
    .select('*')
    .order('sort_order', { ascending: true })

  return (
    <main className="min-h-screen bg-gray-50">
      <NavBar role="admin" fullName="Admin" isAdmin={true} />
      <AdminMindfulness
        categories={categories || []}
        tracks={tracks || []}
      />
    </main>
  )
}
