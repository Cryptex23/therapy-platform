const SENDGRID_API_KEY = process.env.SENDGRID_API_KEY
const FROM_EMAIL = process.env.SENDGRID_FROM_EMAIL || 'noreply@therapyconnect.app'
const FROM_NAME = 'TherapyConnect'

// ─── Core send helper ────────────────────────────────────────────────────────

export async function sendEmail({
  to,
  subject,
  html,
  text,
  attachments,
}: {
  to: string
  subject: string
  html: string
  text?: string
  attachments?: {
    content: string       // base64-encoded
    type: string
    filename: string
    disposition: string
  }[]
}) {
  if (!SENDGRID_API_KEY) {
    console.log('SendGrid not configured — skipping email to', to)
    return { success: false, error: 'SendGrid not configured' }
  }

  try {
    const body: Record<string, unknown> = {
      personalizations: [{ to: [{ email: to }] }],
      from: { email: FROM_EMAIL, name: FROM_NAME },
      subject,
      content: [
        { type: 'text/html', value: html },
        ...(text ? [{ type: 'text/plain', value: text }] : []),
      ],
    }

    if (attachments && attachments.length > 0) {
      body.attachments = attachments
    }

    const response = await fetch('https://api.sendgrid.com/v3/mail/send', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${SENDGRID_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    })

    if (!response.ok) {
      const err = await response.text()
      return { success: false, error: err }
    }
    return { success: true }
  } catch (err) {
    return { success: false, error: String(err) }
  }
}

// ─── Calendar invite generator ───────────────────────────────────────────────

export function generateCalendarInvite({
  title,
  description,
  startTime,
  durationMinutes,
  organizerEmail,
  attendeeEmail,
  location,
}: {
  title: string
  description: string
  startTime: Date
  durationMinutes: number
  organizerEmail: string
  attendeeEmail: string
  location?: string
}): string {
  const endTime = new Date(startTime.getTime() + durationMinutes * 60 * 1000)

  const formatDate = (d: Date) =>
    d.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z'

  const uid = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}@therapyconnect.app`

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//TherapyConnect//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:REQUEST',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTART:${formatDate(startTime)}`,
    `DTEND:${formatDate(endTime)}`,
    `SUMMARY:${title}`,
    `DESCRIPTION:${description.replace(/\n/g, '\\n')}`,
    location ? `LOCATION:${location}` : '',
    `ORGANIZER;CN=TherapyConnect:mailto:${organizerEmail}`,
    `ATTENDEE;CN=Client;RSVP=TRUE:mailto:${attendeeEmail}`,
    `STATUS:CONFIRMED`,
    `SEQUENCE:0`,
    'END:VEVENT',
    'END:VCALENDAR',
  ]
    .filter(Boolean)
    .join('\r\n')
}

// ─── Session confirmation (client + therapist) ───────────────────────────────

export async function sendSessionConfirmation({
  clientEmail,
  clientName,
  therapistEmail,
  therapistName,
  sessionDate,
  durationMinutes,
  sessionType,
  sessionId,
}: {
  clientEmail: string
  clientName: string
  therapistEmail: string
  therapistName: string
  sessionDate: Date
  durationMinutes: number
  sessionType: string
  sessionId: string
}) {
  const dateStr = sessionDate.toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
  const timeStr = sessionDate.toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
  })

  const calInvite = generateCalendarInvite({
    title: `Therapy session with ${therapistName}`,
    description: `Your therapy session with ${therapistName}\n\nDate: ${dateStr}\nTime: ${timeStr}\nDuration: ${durationMinutes} minutes\nFormat: ${
      sessionType === 'online' ? 'Online video call' : 'In person'
    }\n\nManage your session at https://therapyconnect-app.vercel.app/client/sessions`,
    startTime: sessionDate,
    durationMinutes,
    organizerEmail: therapistEmail,
    attendeeEmail: clientEmail,
    location:
      sessionType === 'online'
        ? 'Online — link will be sent'
        : 'In person — contact therapist for address',
  })

  const clientHtml = `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <h2 style="color: #0d9488;">Session confirmed ✓</h2>
      <p>Hi ${clientName},</p>
      <p>Your therapy session has been confirmed.</p>
      <div style="background: #f0fdfa; border-left: 4px solid #0d9488; padding: 16px; margin: 20px 0; border-radius: 4px;">
        <p style="margin: 0; font-weight: bold;">${dateStr}</p>
        <p style="margin: 4px 0; color: #0d9488;">${timeStr} — ${durationMinutes} minutes</p>
        <p style="margin: 4px 0;">With: ${therapistName}</p>
        <p style="margin: 4px 0;">${sessionType === 'online' ? '🎥 Online session' : '🏢 In person'}</p>
      </div>
      <p>A calendar invite is attached to this email.</p>
      <a href="https://therapyconnect-app.vercel.app/client/sessions"
        style="display: inline-block; background: #0d9488; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none;">
        View my sessions
      </a>
      <p style="color: #6b7280; font-size: 12px; margin-top: 20px;">TherapyConnect · Unsubscribe</p>
    </div>
  `

  const therapistHtml = `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <h2 style="color: #0d9488;">New session confirmed</h2>
      <p>Hi ${therapistName},</p>
      <p>You have a confirmed session with ${clientName}.</p>
      <div style="background: #f0fdfa; border-left: 4px solid #0d9488; padding: 16px; margin: 20px 0; border-radius: 4px;">
        <p style="margin: 0; font-weight: bold;">${dateStr}</p>
        <p style="margin: 4px 0; color: #0d9488;">${timeStr} — ${durationMinutes} minutes</p>
        <p style="margin: 4px 0;">Client: ${clientName}</p>
        <p style="margin: 4px 0;">${
          sessionType === 'online'
            ? '🎥 Online session — remember to create the video room'
            : '🏢 In person'
        }</p>
      </div>
      <a href="https://therapyconnect-app.vercel.app/therapist/sessions"
        style="display: inline-block; background: #0d9488; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none;">
        View my sessions
      </a>
      <p style="color: #6b7280; font-size: 12px; margin-top: 20px;">TherapyConnect</p>
    </div>
  `

  // Encode calendar invite — works in Node.js, Edge, and browser runtimes
  const calBase64 = btoa(unescape(encodeURIComponent(calInvite)))

  // Send to client with calendar invite attached
  await sendEmail({
    to: clientEmail,
    subject: `Session confirmed: ${dateStr} at ${timeStr}`,
    html: clientHtml,
    attachments: [
      {
        content: calBase64,
        type: 'text/calendar; method=REQUEST',
        filename: 'session.ics',
        disposition: 'attachment',
      },
    ],
  })

  // Send to therapist (no calendar invite needed)
  await sendEmail({
    to: therapistEmail,
    subject: `New session: ${clientName} on ${dateStr}`,
    html: therapistHtml,
  })
}

// ─── Session reminder (client or therapist) ──────────────────────────────────

export async function sendSessionReminder({
  email,
  name,
  therapistOrClientName,
  isTherapist,
  sessionDate,
  durationMinutes,
  sessionType,
  hoursUntil,
}: {
  email: string
  name: string
  therapistOrClientName: string
  isTherapist: boolean
  sessionDate: Date
  durationMinutes: number
  sessionType: string
  hoursUntil: number
}) {
  const dateStr = sessionDate.toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })
  const timeStr = sessionDate.toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
  })
  const timeLabel = hoursUntil <= 1 ? 'in 1 hour' : 'tomorrow'
  const otherParty = isTherapist
    ? `Client: ${therapistOrClientName}`
    : `Therapist: ${therapistOrClientName}`

  const html = `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <h2 style="color: #0d9488;">Session reminder — ${timeLabel}</h2>
      <p>Hi ${name},</p>
      <p>You have a therapy session <strong>${timeLabel}</strong>.</p>
      <div style="background: #f0fdfa; border-left: 4px solid #0d9488; padding: 16px; margin: 20px 0; border-radius: 4px;">
        <p style="margin: 0; font-weight: bold;">${dateStr} at ${timeStr}</p>
        <p style="margin: 4px 0;">${otherParty}</p>
        <p style="margin: 4px 0;">${sessionType === 'online' ? '🎥 Online session' : '🏢 In person'}</p>
        <p style="margin: 4px 0; color: #6b7280;">${durationMinutes} minutes</p>
      </div>
      ${
        sessionType === 'online'
          ? `<a href="https://therapyconnect-app.vercel.app/${isTherapist ? 'therapist' : 'client'}/sessions"
        style="display: inline-block; background: #0d9488; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none;">
        ${isTherapist ? 'Join / manage session' : 'Join session'}
      </a>`
          : ''
      }
      <p style="color: #6b7280; font-size: 12px; margin-top: 20px;">TherapyConnect</p>
    </div>
  `

  return sendEmail({
    to: email,
    subject: `Reminder: Therapy session ${timeLabel} at ${timeStr}`,
    html,
  })
}