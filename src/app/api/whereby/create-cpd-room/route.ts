import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { data: admin } = await supabase
      .from('admins').select('id').eq('id', user.id).single()
    if (!admin) return NextResponse.json({ error: 'Admin only' }, { status: 403 })

    const { courseId, liveSessionDate, durationMinutes = 90 } = await request.json()

    if (!process.env.WHEREBY_API_KEY) {
      return NextResponse.json({ error: 'Whereby not configured' }, { status: 500 })
    }

    const startTime = new Date(liveSessionDate)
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
        roomNamePrefix: 'cpd-webinar',
        roomMode: 'group', // allows many participants
        startDate: startTime.toISOString(),
      }),
    })

    if (!response.ok) {
      const err = await response.text()
      return NextResponse.json({ error: 'Failed to create room', details: err }, { status: 500 })
    }

    const room = await response.json()

    await supabase.from('cpd_courses').update({
      whereby_room_url: room.roomUrl,
      whereby_host_room_url: room.hostRoomUrl,
      has_live_session: true,
      live_session_date: liveSessionDate,
    }).eq('id', courseId)

    return NextResponse.json({
      roomUrl: room.roomUrl,
      hostRoomUrl: room.hostRoomUrl,
    })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}