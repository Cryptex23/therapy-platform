export const COMMON_TIMEZONES = [
  { label: 'London (GMT/BST)', value: 'Europe/London' },
  { label: 'Dublin (GMT/IST)', value: 'Europe/Dublin' },
  { label: 'Paris / Berlin / Rome (CET)', value: 'Europe/Paris' },
  { label: 'Athens / Helsinki (EET)', value: 'Europe/Athens' },
  { label: 'Dubai (GST)', value: 'Asia/Dubai' },
  { label: 'Mumbai / Delhi (IST)', value: 'Asia/Kolkata' },
  { label: 'Singapore / Hong Kong (SGT)', value: 'Asia/Singapore' },
  { label: 'Tokyo (JST)', value: 'Asia/Tokyo' },
  { label: 'Sydney (AEST)', value: 'Australia/Sydney' },
  { label: 'New York (EST/EDT)', value: 'America/New_York' },
  { label: 'Chicago (CST/CDT)', value: 'America/Chicago' },
  { label: 'Denver (MST/MDT)', value: 'America/Denver' },
  { label: 'Los Angeles (PST/PDT)', value: 'America/Los_Angeles' },
  { label: 'Toronto (EST/EDT)', value: 'America/Toronto' },
  { label: 'São Paulo (BRT)', value: 'America/Sao_Paulo' },
  { label: 'Lagos (WAT)', value: 'Africa/Lagos' },
  { label: 'Nairobi (EAT)', value: 'Africa/Nairobi' },
  { label: 'Cape Town (SAST)', value: 'Africa/Johannesburg' },
]

// Format a UTC date for display in a specific timezone
export function formatInTimezone(
  utcDate: Date | string,
  timezone: string,
  options?: Intl.DateTimeFormatOptions
): string {
  const date = typeof utcDate === 'string' ? new Date(utcDate) : utcDate
  return date.toLocaleString('en-GB', {
    timeZone: timezone,
    ...options,
  })
}

// Format just the time
export function formatTimeInTimezone(utcDate: Date | string, timezone: string): string {
  const date = typeof utcDate === 'string' ? new Date(utcDate) : utcDate
  return date.toLocaleTimeString('en-GB', {
    timeZone: timezone,
    hour: '2-digit',
    minute: '2-digit',
  })
}

// Format just the date
export function formatDateInTimezone(utcDate: Date | string, timezone: string): string {
  const date = typeof utcDate === 'string' ? new Date(utcDate) : utcDate
  return date.toLocaleDateString('en-GB', {
    timeZone: timezone,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

// Get user's browser timezone automatically
export function getBrowserTimezone(): string {
  return Intl.DateTimeFormat().resolvedOptions().timeZone
}

// Convert a therapist's local availability slot to UTC Date objects
// e.g. therapist in London says "Monday 9am" → what is that in UTC?
export function availabilityToUTC(
  dayOfWeek: number,
  localTime: string, // "09:00"
  therapistTimezone: string,
  referenceDate: Date = new Date()
): Date {
  const [hours, minutes] = localTime.split(':').map(Number)

  // Find the next occurrence of this day of week
  const date = new Date(referenceDate)
  const diff = (dayOfWeek - date.getDay() + 7) % 7
  date.setDate(date.getDate() + diff)

  // Create a date string in the therapist's timezone
  const year = date.toLocaleString('en-GB', { timeZone: therapistTimezone, year: 'numeric' })
  const month = date.toLocaleString('en-GB', { timeZone: therapistTimezone, month: '2-digit' })
  const day = date.toLocaleString('en-GB', { timeZone: therapistTimezone, day: '2-digit' })

  // Parse as UTC then adjust for timezone offset
  const localDateStr = `${year}-${month}-${day}T${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:00`
  const utcDate = new Date(
    new Date(localDateStr).toLocaleString('en-US', { timeZone: 'UTC' })
  )

  // Get offset between therapist timezone and UTC
  const localMs = new Date(localDateStr + 'Z').getTime()
  const tzMs = new Date(
    new Date(localDateStr).toLocaleString('en-US', { timeZone: therapistTimezone })
  ).getTime()
  const offset = localMs - tzMs

  return new Date(new Date(localDateStr).getTime() + offset)
}

// Get the timezone abbreviation for display (e.g. "BST", "EST")
export function getTimezoneAbbr(timezone: string): string {
  const date = new Date()
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: timezone,
    timeZoneName: 'short',
  }).formatToParts(date)
  return parts.find(p => p.type === 'timeZoneName')?.value || timezone
}