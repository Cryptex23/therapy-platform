import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { sendSessionConfirmation } from '@/lib/email'

export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { sessionId } = await request.json()

  const { data: session } = await supabase
    .from('sessions')
    .select(`
      *,
      therapist:profiles!sessions_therapist_id_fkey (full_name, email),
      client:profiles!sessions_client_id_fkey (full_name, email)
    `)
    .eq('id', sessionId)
    .single()

  if (!session) return NextResponse.json({ error: 'Session not found' }, { status: 404 })

  await sendSessionConfirmation({
    clientEmail: session.client.email,
    clientName: session.client.full_name || 'Client',
    therapistEmail: session.therapist.email,
    therapistName: session.therapist.full_name || 'Therapist',
    sessionDate: new Date(session.scheduled_at),
    durationMinutes: session.duration_minutes,
    sessionType: session.session_type || 'online',
    sessionId: session.id,
  })

  return NextResponse.json({ ok: true })
}