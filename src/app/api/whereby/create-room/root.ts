import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { sessionId, scheduledAt, durationMinutes } = await request.json()

  // Verify this user is the therapist for this session
  const { data: session } = await supabase
    .from('sessions')
    .select('*')
    .eq('id', sessionId)
    .eq('therapist_id', user.id)
    .single()

  if (!session) {
    return NextResponse.json({ error: 'Session not found' }, { status: 404 })
  }

  // Create room via Whereby API
  const startTime = new Date(scheduledAt)
  const endTime = new Date(startTime.getTime() + durationMinutes * 60 * 1000)

  const response = await fetch('https://api.whereby.dev/v1/meetings', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${process.env.WHEREBY_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      endDate: endTime.toISOString(),
      fields: ['hostRoomUrl'],
      roomNamePrefix: 'therapy-session',
      roomMode: 'normal',
      startDate: startTime.toISOString(),
    }),
  })

  if (!response.ok) {
    const err = await response.text()
    return NextResponse.json({ error: 'Failed to create room', details: err }, { status: 500 })
  }

  const room = await response.json()

  // Save room URLs to session
  await supabase
    .from('sessions')
    .update({
      whereby_room_url: room.roomUrl,
      whereby_host_room_url: room.hostRoomUrl,
      whereby_room_name: room.meetingId,
    })
    .eq('id', sessionId)

  return NextResponse.json({
    roomUrl: room.roomUrl,
    hostRoomUrl: room.hostRoomUrl,
  })
}