'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import {
  getBrowserTimezone,
  formatTimeInTimezone,
  formatDateInTimezone,
  getTimezoneAbbr,
  COMMON_TIMEZONES
} from '@/lib/timezone'

function generateSlotsForDate(
  date: Date,
  availability: any[],
  existingSessions: any[],
  therapistTimezone: string
): Date[] {
  const slots: Date[] = []
  const now = new Date()
  // Require at least 15 minutes notice
  const cutoff = new Date(now.getTime() + 15 * 60 * 1000)

  const bookedTimes = new Set(
    existingSessions.map(s => new Date(s.scheduled_at).toISOString())
  )

  const dowStr = date.toLocaleDateString('en-US', { timeZone: therapistTimezone, weekday: 'long' })
  const dowMap: Record<string, number> = {
    Sunday: 0, Monday: 1, Tuesday: 2, Wednesday: 3,
    Thursday: 4, Friday: 5, Saturday: 6
  }
  const dow = dowMap[dowStr]
  const dayAvail = availability.filter(a => a.day_of_week === dow)

  for (const avail of dayAvail) {
    const [startH] = avail.start_time.split(':').map(Number)
    const [endH] = avail.end_time.split(':').map(Number)
    const tzDate = date.toLocaleDateString('en-CA', { timeZone: therapistTimezone })

    for (let h = startH; h < endH; h++) {
      const timeStr = `${tzDate}T${String(h).padStart(2, '0')}:00:00`
      const tzSlot = new Date(new Date(timeStr).toLocaleString('en-US', { timeZone: therapistTimezone }))
      const offset = new Date(timeStr).getTime() - tzSlot.getTime()
      const utcTime = new Date(new Date(timeStr).getTime() + offset)
      // Use cutoff instead of now — requires 15 min notice
      if (utcTime > cutoff && !bookedTimes.has(utcTime.toISOString())) {
        slots.push(utcTime)
      }
    }
  }
  return slots
}

function getAvailableDays(availability: any[], therapistTimezone: string): Set<string> {
  const availDays = new Set<string>()
  const now = new Date()
  const dowMap: Record<string, number> = {
    Sunday: 0, Monday: 1, Tuesday: 2, Wednesday: 3,
    Thursday: 4, Friday: 5, Saturday: 6
  }
  const availableDows = new Set(availability.map(a => a.day_of_week))

  // Start from d = 0 to include today
  for (let d = 0; d <= 730; d++) {
    const date = new Date(now)
    date.setDate(now.getDate() + d)
    const dowStr = date.toLocaleDateString('en-US', { timeZone: therapistTimezone, weekday: 'long' })
    if (availableDows.has(dowMap[dowStr])) {
      availDays.add(date.toLocaleDateString('en-CA'))
    }
  }
  return availDays
}

export default function BookingForm({
  therapist, availability, existingSessions, clientId
}: {
  therapist: any
  availability: any[]
  existingSessions: any[]
  clientId: string
}) {
  const router = useRouter()
  const therapistTimezone = therapist.display_timezone || 'Europe/London'

  const [clientTimezone, setClientTimezone] = useState(getBrowserTimezone())
  const [showTzPicker, setShowTzPicker] = useState(false)
  const [sessionType, setSessionType] = useState<'online' | 'in_person'>('online')
  const [selectedDate, setSelectedDate] = useState('')
  const [selectedSlot, setSelectedSlot] = useState<Date | null>(null)
  const [slotsForDate, setSlotsForDate] = useState<Date[]>([])
  const [notes, setNotes] = useState('')
  const [booking, setBooking] = useState(false)
  const [booked, setBooked] = useState(false)
  const [error, setError] = useState('')
  const [bookedSessionId, setBookedSessionId] = useState<string | null>(null)
  const [paymentMethod, setPaymentMethod] = useState<'platform' | 'direct'>('platform')

  const availableDays = getAvailableDays(availability, therapistTimezone)
  const clientTzAbbr = getTimezoneAbbr(clientTimezone)
  const therapistTzAbbr = getTimezoneAbbr(therapistTimezone)

  const now = new Date()
  const minDate = now.toLocaleDateString('en-CA') // today
  const maxDate = new Date(Date.now() + 730 * 24 * 60 * 60 * 1000).toLocaleDateString('en-CA')

  useEffect(() => {
    if (!selectedDate) { setSlotsForDate([]); return }
    const date = new Date(selectedDate + 'T12:00:00')
    const slots = generateSlotsForDate(date, availability, existingSessions, therapistTimezone)
    setSlotsForDate(slots)
    setSelectedSlot(null)
  }, [selectedDate])

  const handleBook = async () => {
    if (!selectedSlot) return
    setBooking(true)
    setError('')
    const supabase = createClient()

    const { data: newSession, error: sessionError } = await supabase
      .from('sessions')
      .insert({
        therapist_id: therapist.id,
        client_id: clientId,
        scheduled_at: selectedSlot.toISOString(),
        duration_minutes: 50,
        status: sessionType === 'online' && paymentMethod === 'platform'
          ? 'confirmed'
          : 'pending',
        notes,
        session_type: sessionType,
        payment_method: paymentMethod,
        payment_status: 'unpaid',
      })
      .select()
      .single()

    if (sessionError || !newSession) {
      setError('Failed to book. Please try again.')
      setBooking(false)
      return
    }

    if (sessionType === 'online') {
      try {
        await fetch('/api/video/create-session-room', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            sessionId: newSession.id,
            scheduledAt: selectedSlot.toISOString(),
            durationMinutes: 50,
          }),
        })
      } catch (err) {
        console.error('Video room creation failed:', err)
      }

      try {
        await fetch('/api/reminders/confirm', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sessionId: newSession.id }),
        })
      } catch (err) {
        console.error('Confirmation email failed:', err)
      }
    }

    setBookedSessionId(newSession.id)
    setBooked(true)
    setBooking(false)
  }

  // Booked success screen — at component level, outside handleBook
  if (booked) {
    return (
      <main className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="bg-white rounded-2xl p-10 max-w-md w-full text-center shadow-sm">
          <div className="text-5xl mb-4">✓</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">
            {sessionType === 'online' ? 'Session confirmed!' : 'Session requested!'}
          </h2>
          {sessionType === 'online' ? (
            <>
              <p className="text-gray-500 mb-2">
                Your online session has been automatically confirmed.
              </p>
              <p className="text-sm text-gray-400 mb-2">
                {selectedSlot && formatDateInTimezone(selectedSlot, clientTimezone)} at{' '}
                {selectedSlot && formatTimeInTimezone(selectedSlot, clientTimezone)} ({clientTzAbbr})
              </p>
              <div className="bg-teal-50 border border-teal-200 rounded-xl p-4 mb-6 text-sm">
                <p className="text-teal-700 font-medium mb-1">🎥 Video room is ready</p>
                <p className="text-teal-600 text-xs">
                  A calendar invite has been sent to your email.
                  You can join the session from My Sessions closer to the time.
                </p>
              </div>
            </>
          ) : (
            <>
              <p className="text-gray-500 mb-2">
                Your in-person session request has been sent to the therapist.
              </p>
              <p className="text-sm text-gray-400 mb-6">
                {selectedSlot && formatDateInTimezone(selectedSlot, clientTimezone)} at{' '}
                {selectedSlot && formatTimeInTimezone(selectedSlot, clientTimezone)} ({clientTzAbbr})
                · Awaiting confirmation
              </p>
            </>
          )}
          <div className="flex gap-3">
            <button onClick={() => router.push('/client/sessions')}
              className="flex-1 bg-teal-600 text-white py-2.5 rounded-lg font-medium hover:bg-teal-700 transition">
              View my sessions
            </button>
            <button onClick={() => router.push('/therapists')}
              className="flex-1 border border-gray-200 py-2.5 rounded-lg font-medium hover:bg-gray-50 transition text-gray-600">
              Browse more
            </button>
          </div>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm px-8 py-4 flex justify-between items-center">
        <h1 className="text-lg font-semibold text-teal-700">TherapyConnect</h1>
        <a href="/therapists" className="text-sm text-gray-500 hover:text-teal-600">← Back</a>
      </nav>

      <div className="max-w-2xl mx-auto px-8 py-10">

        {/* Therapist info */}
        <div className="bg-white rounded-xl p-6 shadow-sm mb-6">
          <div className="flex items-center gap-4">
            {therapist.profiles?.avatar_url ? (
              <img src={therapist.profiles.avatar_url} alt=""
                className="w-14 h-14 rounded-full object-cover border border-gray-200" />
            ) : (
              <div className="w-14 h-14 rounded-full bg-teal-100 flex items-center justify-center">
                <span className="text-xl text-teal-600">
                  {therapist.profiles?.full_name?.[0] || '?'}
                </span>
              </div>
            )}
            <div>
              <h2 className="text-xl font-bold text-gray-800">{therapist.profiles?.full_name}</h2>
              {therapist.hourly_rate && (
                <p className="text-teal-600 font-medium">£{therapist.hourly_rate}/session</p>
              )}
              <p className="text-xs text-gray-400">Timezone: {therapistTzAbbr}</p>
            </div>
          </div>
          {therapist.bio && <p className="text-sm text-gray-600 mt-3">{therapist.bio}</p>}
        </div>

        {/* Timezone selector */}
        <div className="bg-white rounded-xl p-4 shadow-sm mb-6">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-700">
              Times shown in:{' '}
              <span className="font-semibold text-teal-600">{clientTzAbbr}</span>
            </p>
            <button onClick={() => setShowTzPicker(!showTzPicker)}
              className="text-xs text-teal-600 border border-teal-200 px-3 py-1 rounded-lg hover:bg-teal-50 transition">
              Change timezone
            </button>
          </div>
          {showTzPicker && (
            <select value={clientTimezone}
              onChange={e => { setClientTimezone(e.target.value); setShowTzPicker(false) }}
              className="mt-3 w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500">
              {COMMON_TIMEZONES.map(tz => (
                <option key={tz.value} value={tz.value}>{tz.label}</option>
              ))}
            </select>
          )}
        </div>

        {availability.length === 0 ? (
          <div className="bg-white rounded-xl p-10 text-center text-gray-400 shadow-sm">
            This therapist hasn't set their availability yet. Please check back later.
          </div>
        ) : (
          <div className="bg-white rounded-xl p-6 shadow-sm space-y-6">

            {/* Session type */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Session type
              </label>
              <div className="flex gap-3">
                <button type="button" onClick={() => setSessionType('online')}
                  className={`flex-1 py-2.5 rounded-lg text-sm font-medium border transition ${
                    sessionType === 'online'
                      ? 'bg-teal-600 text-white border-teal-600'
                      : 'border-gray-200 text-gray-600 hover:border-teal-400'
                  }`}>
                  🎥 Online
                </button>
                <button type="button" onClick={() => setSessionType('in_person')}
                  className={`flex-1 py-2.5 rounded-lg text-sm font-medium border transition ${
                    sessionType === 'in_person'
                      ? 'bg-teal-600 text-white border-teal-600'
                      : 'border-gray-200 text-gray-600 hover:border-teal-400'
                  }`}>
                  🏢 In person
                  {therapist.location_city && (
                    <span className="block text-xs font-normal opacity-75">
                      {therapist.location_city}
                    </span>
                  )}
                </button>
              </div>
            </div>

            {/* Date picker */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select a date{' '}
                <span className="text-gray-400 font-normal text-xs">
                  — same-day bookings available
                </span>
              </label>
              <input
                type="date"
                min={minDate}
                max={maxDate}
                value={selectedDate}
                onChange={e => setSelectedDate(e.target.value)}
                onClick={e => (e.target as HTMLInputElement).showPicker?.()}
                className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 cursor-pointer"
              />
              {selectedDate && !availableDays.has(selectedDate) && (
                <p className="text-amber-600 text-xs mt-2">
                  ⚠ The therapist is not available on this day. Please choose another date.
                </p>
              )}
              {selectedDate && availableDays.has(selectedDate) && slotsForDate.length === 0 && (
                <p className="text-amber-600 text-xs mt-2">
                  All slots on this day are booked or have passed. Please try another date.
                </p>
              )}
            </div>

            {/* Time slots */}
            {selectedDate && availableDays.has(selectedDate) && slotsForDate.length > 0 && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select a time{' '}
                  <span className="text-gray-400 font-normal text-xs">({clientTzAbbr})</span>
                </label>
                <div className="flex flex-wrap gap-2">
                  {slotsForDate.map(slot => (
                    <button key={slot.toISOString()} type="button"
                      onClick={() => setSelectedSlot(slot)}
                      className={`px-4 py-2 rounded-lg text-sm font-medium border transition ${
                        selectedSlot?.toISOString() === slot.toISOString()
                          ? 'bg-teal-600 text-white border-teal-600'
                          : 'bg-white text-gray-600 border-gray-200 hover:border-teal-400'
                      }`}>
                      {formatTimeInTimezone(slot, clientTimezone)}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Confirm section */}
            {selectedSlot && (
              <div className="border-t border-gray-100 pt-6">
                <h3 className="font-semibold text-gray-700 mb-4">Confirm booking</h3>

                {/* Booking summary */}
                <div className="bg-teal-50 rounded-lg p-4 mb-4 text-sm">
                  <p className="font-semibold text-teal-800">
                    {formatDateInTimezone(selectedSlot, clientTimezone)}
                  </p>
                  <p className="text-teal-700">
                    {formatTimeInTimezone(selectedSlot, clientTimezone)} ({clientTzAbbr}) — 50 minutes
                  </p>
                  {clientTimezone !== therapistTimezone && (
                    <p className="text-teal-500 text-xs mt-1">
                      {formatTimeInTimezone(selectedSlot, therapistTimezone)} ({therapistTzAbbr}) for therapist
                    </p>
                  )}
                  {therapist.hourly_rate && (
                    <p className="font-semibold text-teal-800 mt-2">£{therapist.hourly_rate}</p>
                  )}
                  <p className="text-teal-600 text-xs mt-1">
                    {sessionType === 'online' ? '🎥 Online session' : '🏢 In-person session'}
                  </p>
                </div>

                {/* Payment method */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    How will you pay?
                  </label>
                  <div className="flex gap-3 mb-2">
                    <button type="button" onClick={() => setPaymentMethod('platform')}
                      className={`flex-1 py-2.5 rounded-lg text-sm font-medium border transition ${
                        paymentMethod === 'platform'
                          ? 'bg-teal-600 text-white border-teal-600'
                          : 'border-gray-200 text-gray-600 hover:border-teal-400'
                      }`}>
                      💳 Pay online
                    </button>
                    <button type="button" onClick={() => setPaymentMethod('direct')}
                      className={`flex-1 py-2.5 rounded-lg text-sm font-medium border transition ${
                        paymentMethod === 'direct'
                          ? 'bg-teal-600 text-white border-teal-600'
                          : 'border-gray-200 text-gray-600 hover:border-teal-400'
                      }`}>
                      🤝 Pay therapist directly
                    </button>
                  </div>
                  {paymentMethod === 'direct' && (
                    <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-700">
                      Your therapist will confirm your booking once payment is received.
                      Contact them to arrange payment details.
                    </div>
                  )}
                </div>

                {/* Notes */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Notes for therapist{' '}
                    <span className="text-gray-400 font-normal">(optional)</span>
                  </label>
                  <textarea
                    value={notes}
                    onChange={e => setNotes(e.target.value)}
                    rows={3}
                    placeholder="Anything you'd like your therapist to know before the session..."
                    className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>

                {/* Cancellation policy */}
                <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 mb-4 text-xs text-gray-600">
                  <p className="font-medium text-gray-700 mb-2">Cancellation policy</p>
                  <div className="space-y-1">
                    <p>🟢 Cancel <strong>7+ days</strong> before → <strong>100% refund</strong></p>
                    <p>🟡 Cancel <strong>3–7 days</strong> before → <strong>50% refund</strong></p>
                    <p>🔴 Cancel within <strong>24 hours</strong> → <strong>no refund</strong></p>
                  </div>
                </div>

                {error && <p className="text-red-500 text-sm mb-3">{error}</p>}

                <button onClick={handleBook} disabled={booking}
                  className="w-full bg-teal-600 text-white py-3 rounded-lg font-medium hover:bg-teal-700 transition disabled:opacity-50">
                  {booking ? 'Booking...' : 'Confirm booking'}
                </button>
                <p className="text-xs text-gray-400 text-center mt-2">
                  {sessionType === 'online' && paymentMethod === 'platform'
                    ? 'Online sessions are confirmed immediately'
                    : 'The therapist will confirm shortly'}
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  )
}
