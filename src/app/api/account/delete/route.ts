import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { confirmation } = await request.json()
  if (confirmation !== 'DELETE MY ACCOUNT') {
    return NextResponse.json({ error: 'Confirmation text incorrect' }, { status: 400 })
  }

  // Delete all user data — cascade deletes handle related records
  // Order matters due to foreign key constraints
  await supabase.from('tool_results').delete().eq('user_id', user.id)
  await supabase.from('intake_forms').delete().eq('client_id', user.id)
  await supabase.from('notes').delete().eq('author_id', user.id)
  await supabase.from('reviews').delete().eq('client_id', user.id)
  await supabase.from('reschedule_requests').delete().eq('requested_by', user.id)
  await supabase.from('session_change_requests').delete().eq('requested_by', user.id)
  await supabase.from('sessions').delete().eq('client_id', user.id)
  await supabase.from('sessions').delete().eq('therapist_id', user.id)
  await supabase.from('therapists').delete().eq('id', user.id)
  await supabase.from('profiles').delete().eq('id', user.id)

  // Delete auth user — must be last
  const { error } = await supabase.auth.admin.deleteUser(user.id)

  if (error) {
    return NextResponse.json({ error: 'Failed to delete auth account' }, { status: 500 })
  }

  return NextResponse.json({ ok: true })
}