import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { sendSessionReminder, sendSessionConfirmation } from '@/lib/email'
import { sendEmail } from '@/lib/email'

export async function POST(request: NextRequest) {
  // Verify this is called from a cron job or internal source
  const authHeader = request.headers.get('authorization')
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const supabase = await createClient()
  const now = new Date()

  // Find sessions that need 24h reminders
  const in24h = new Date(now.getTime() + 24 * 60 * 60 * 1000)
  const in25h = new Date(now.getTime() + 25 * 60 * 60 * 1000)

  // Find sessions that need 1h reminders
  const in1h = new Date(now.getTime() + 60 * 60 * 1000)
  const in2h = new Date(now.getTime() + 2 * 60 * 60 * 1000)

  const { data: sessions24h } = await supabase
    .from('sessions')
    .select(`
      *,
      therapist:profiles!sessions_therapist_id_fkey (full_name, email, phone),
      client:profiles!sessions_client_id_fkey (full_name, email, phone)
    `)
    .eq('status', 'confirmed')
    .gte('scheduled_at', in24h.toISOString())
    .lte('scheduled_at', in25h.toISOString())

  const { data: sessions1h } = await supabase
    .from('sessions')
    .select(`
      *,
      therapist:profiles!sessions_therapist_id_fkey (full_name, email, phone),
      client:profiles!sessions_client_id_fkey (full_name, email, phone)
    `)
    .eq('status', 'confirmed')
    .gte('scheduled_at', in1h.toISOString())
    .lte('scheduled_at', in2h.toISOString())

  const results = { sent: 0, failed: 0 }

  // Send 24h reminders
  for (const session of (sessions24h || [])) {
    // Check not already sent
    const { data: existing } = await supabase
      .from('reminders')
      .select('id')
      .eq('session_id', session.id)
      .eq('reminder_type', 'session_24h')
      .limit(1)
      .single()

    if (existing) continue

    const sessionDate = new Date(session.scheduled_at)

    // Client reminder
    if (session.client?.email) {
      const result = await sendSessionReminder({
        email: session.client.email,
        name: session.client.full_name || 'there',
        therapistOrClientName: session.therapist?.full_name || 'your therapist',
        isTherapist: false,
        sessionDate,
        durationMinutes: session.duration_minutes,
        sessionType: session.session_type || 'online',
        hoursUntil: 24,
      })
      await supabase.from('reminders').insert({
        session_id: session.id,
        recipient_id: session.client_id,
        reminder_type: 'session_24h',
        channel: 'email',
        status: result.success ? 'sent' : 'failed',
        scheduled_for: now.toISOString(),
        sent_at: result.success ? now.toISOString() : null,
        error_message: result.error || null,
      })
      result.success ? results.sent++ : results.failed++
    }

    // Therapist reminder
    if (session.therapist?.email) {
      const result = await sendSessionReminder({
        email: session.therapist.email,
        name: session.therapist.full_name || 'there',
        therapistOrClientName: session.client?.full_name || 'your client',
        isTherapist: true,
        sessionDate,
        durationMinutes: session.duration_minutes,
        sessionType: session.session_type || 'online',
        hoursUntil: 24,
      })
      await supabase.from('reminders').insert({
        session_id: session.id,
        recipient_id: session.therapist_id,
        reminder_type: 'session_24h',
        channel: 'email',
        status: result.success ? 'sent' : 'failed',
        scheduled_for: now.toISOString(),
        sent_at: result.success ? now.toISOString() : null,
      })
      result.success ? results.sent++ : results.failed++
    }
  }

  // Send 1h reminders (same pattern)
  for (const session of (sessions1h || [])) {
    const { data: existing } = await supabase
      .from('reminders')
      .select('id')
      .eq('session_id', session.id)
      .eq('reminder_type', 'session_1h')
      .limit(1)
      .single()

    if (existing) continue

    const sessionDate = new Date(session.scheduled_at)

    if (session.client?.email) {
      const result = await sendSessionReminder({
        email: session.client.email,
        name: session.client.full_name || 'there',
        therapistOrClientName: session.therapist?.full_name || 'your therapist',
        isTherapist: false,
        sessionDate,
        durationMinutes: session.duration_minutes,
        sessionType: session.session_type || 'online',
        hoursUntil: 1,
      })
      await supabase.from('reminders').insert({
        session_id: session.id,
        recipient_id: session.client_id,
        reminder_type: 'session_1h',
        channel: 'email',
        status: result.success ? 'sent' : 'failed',
        scheduled_for: now.toISOString(),
        sent_at: result.success ? now.toISOString() : null,
      })
      result.success ? results.sent++ : results.failed++
    }

    if (session.therapist?.email) {
      const result = await sendSessionReminder({
        email: session.therapist.email,
        name: session.therapist.full_name || 'there',
        therapistOrClientName: session.client?.full_name || 'your client',
        isTherapist: true,
        sessionDate,
        durationMinutes: session.duration_minutes,
        sessionType: session.session_type || 'online',
        hoursUntil: 1,
      })
      await supabase.from('reminders').insert({
        session_id: session.id,
        recipient_id: session.therapist_id,
        reminder_type: 'session_1h',
        channel: 'email',
        status: result.success ? 'sent' : 'failed',
        scheduled_for: now.toISOString(),
        sent_at: result.success ? now.toISOString() : null,
      })
      result.success ? results.sent++ : results.failed++
    }
  }

  // ── Insurance expiry reminders ──────────────────────────────
  const in30days = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000)
  const in31days = new Date(now.getTime() + 31 * 24 * 60 * 60 * 1000)

  const { data: expiringInsurance } = await supabase
    .from('therapists')
    .select('id, insurance_expiry, insurance_provider, profiles(full_name, email)')
    .gte('insurance_expiry', in30days.toISOString().split('T')[0])
    .lte('insurance_expiry', in31days.toISOString().split('T')[0])

  for (const therapist of (expiringInsurance || [])) {
    const profile = (therapist as any).profiles
    if (!profile?.email) continue

    // Check not already sent this reminder
    const { data: existingReminder } = await supabase
      .from('reminders')
      .select('id')
      .eq('recipient_id', therapist.id)
      .eq('reminder_type', 'insurance_expiry')
      .gte('created_at', new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString())
      .single()

    if (existingReminder) continue

    const result = await sendEmail({
      to: profile.email,
      subject: '⚠ Your professional insurance expires in 30 days',
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h2 style="color: #d97706;">Insurance renewal reminder</h2>
          <p>Hi ${profile.full_name},</p>
          <p>Your professional indemnity insurance with <strong>${therapist.insurance_provider || 'your provider'}</strong>
          expires on <strong>${new Date(therapist.insurance_expiry).toLocaleDateString('en-GB', {
            day: 'numeric', month: 'long', year: 'numeric'
          })}</strong>.</p>
          <p>Please renew your insurance to continue practising. Your profile will be flagged if insurance lapses.</p>
          <a href="https://therapyconnect-app.vercel.app/therapist/profile"
            style="display: inline-block; background: #d97706; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; margin-top: 12px;">
            Update insurance details
          </a>
        </div>
      `,
    })

    // Record that reminder was sent
    await supabase.from('reminders').insert({
      session_id: null,
      recipient_id: therapist.id,
      reminder_type: 'insurance_expiry',
      channel: 'email',
      status: result.success ? 'sent' : 'failed',
      scheduled_for: now.toISOString(),
      sent_at: result.success ? now.toISOString() : null,
      error_message: result.error || null,
    })

    result.success ? results.sent++ : results.failed++
  }

  // ── End insurance reminders ─────────────────────────────────

  return NextResponse.json({ ok: true, results })

  return NextResponse.json({ ok: true, results })
}