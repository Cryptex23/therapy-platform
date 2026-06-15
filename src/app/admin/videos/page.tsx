import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import AdminVideos from '@/components/AdminVideos'
import NavBar from '@/components/NavBar'

export default async function AdminVideosPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: admin } = await supabase.from('admins').select('id').eq('id', user.id).single()
  if (!admin) redirect('/dashboard')

  const { data: categories } = await supabase
    .from('video_categories').select('*').order('sort_order')
  const { data: videos } = await supabase
    .from('videos').select('*').order('sort_order')

  return (
    <main className="min-h-screen bg-gray-50">
      <NavBar role="admin" fullName="Admin" isAdmin={true} />
      <AdminVideos categories={categories || []} videos={videos || []} />
    </main>
  )
}
