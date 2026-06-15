import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import AdminArticles from '@/components/AdminArticles'
import NavBar from '@/components/NavBar'

export default async function AdminArticlesPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: admin } = await supabase.from('admins').select('id').eq('id', user.id).single()
  if (!admin) redirect('/dashboard')

  const { data: articles } = await supabase
    .from('articles')
    .select('*, article_tags(tag)')
    .order('created_at', { ascending: false })

  return (
    <main className="min-h-screen bg-gray-50">
      <NavBar role="admin" fullName="Admin" isAdmin={true} />
      <AdminArticles articles={articles || []} />
    </main>
  )
}
