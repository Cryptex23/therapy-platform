import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { sessionId, scheduledAt, durationMinutes } = await request.json()

    console.log('WHEREBY KEY LENGTH:', process.env.WHEREBY_API_KEY?.length || 0)
    console.log('WHEREBY KEY START:', process.env.WHEREBY_API_KEY?.substring(0, 20))

    console.log('Whereby key present:', !!process.env.WHEREBY_API_KEY)
    console.log('Creating room for session:', sessionId)

    if (!process.env.WHEREBY_API_KEY) {
      return NextResponse.json({ error: 'Whereby API key not configured' }, { status: 500 })
    }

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
      console.log('Whereby API error:', err)
      return NextResponse.json({ error: 'Failed to create room', details: err }, { status: 500 })
    }

    // Allow creation by either the therapist OR during auto-booking (client booking online session)
    const { data: session } = await supabase
      .from('sessions')
      .select('*')
      .eq('id', sessionId)
      .or(`therapist_id.eq.${user.id},client_id.eq.${user.id}`)
      .single()

    // Allow creation by either the therapist OR during auto-booking (client booking online session)
    const { data: sessionData } = await supabase
      .from('sessions')
      .select('*')
      .eq('id', sessionId)
      .or(`therapist_id.eq.${user.id},client_id.eq.${user.id}`)
      .single()

    if (!session) {
      return NextResponse.json({ error: 'Session not found' }, { status: 404 })
    }

    const room = await response.json()
    console.log('Room created:', room.roomUrl)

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
  } catch (err) {
    console.log('Unexpected error:', err)
    return NextResponse.json({ error: 'Unexpected error', details: String(err) }, { status: 500 })
  }
}