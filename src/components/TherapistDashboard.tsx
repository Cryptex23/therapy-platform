'use client'
import Link from 'next/link'
import NavBar from '@/components/NavBar'

export default function TherapistDashboard({
  profile,
  therapist,
  isAdmin,
  stats,
}: {
  profile: any
  therapist?: any
  isAdmin?: boolean
  stats?: {
    upcoming: number
    totalClients: number
    totalNotes: number
  }
}) {
  const status = therapist?.status || 'pending'

  const statusBanner: Record<string, { bg: string, text: string, message: string }> = {
    pending: {
      bg: 'bg-amber-50 border-amber-200',
      text: 'text-amber-700',
      message: '⏳ Your account is pending review. Complete your profile and upload your credentials to speed up approval.'
    },
    approved: {
      bg: 'bg-teal-50 border-teal-200',
      text: 'text-teal-700',
      message: '✓ Your account is approved and visible to clients.'
    },
    rejected: {
      bg: 'bg-red-50 border-red-200',
      text: 'text-red-700',
      message: `✗ Your application was rejected${therapist?.rejection_reason ? `: ${therapist.rejection_reason}` : ''}. Please update your profile and resubmit.`
    },
  }

  const statCards = [
    {
      label: 'Upcoming sessions',
      value: stats?.upcoming ?? 0,
      href: '/therapist/sessions',
      color: 'text-teal-600'
    },
    {
      label: 'Total clients',
      value: stats?.totalClients ?? 0,
      href: '/therapist/sessions',
      color: 'text-teal-600'
    },
    {
      label: 'Client notes',
      value: stats?.totalNotes ?? 0,
      href: '/therapist/notes',
      color: 'text-teal-600'
    },
    {
      label: 'Earnings this month',
      value: '£0',
      href: '/therapist/profile',
      color: 'text-teal-600'
    },
  ]

  return (
    <main className="min-h-screen bg-gray-50">
      <NavBar
        role="therapist"
        fullName={profile.full_name || profile.email}
        avatarUrl={profile.avatar_url}
        isAdmin={isAdmin}
      />

      <div className="max-w-5xl mx-auto px-8 py-10">
        <div className={`border rounded-xl p-4 mb-8 ${statusBanner[status].bg}`}>
          <p className={`text-sm ${statusBanner[status].text}`}>
            {statusBanner[status].message}
          </p>
        </div>

        <h2 className="text-2xl font-bold text-gray-800 mb-8">Therapist dashboard</h2>

        <div className="grid grid-cols-2 gap-6 md:grid-cols-4 mb-10">
          {statCards.map(s => (
            <Link key={s.label} href={s.href}
              className="bg-white rounded-xl p-5 shadow-sm hover:shadow-md transition block">
              <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
              <p className="text-sm text-gray-500 mt-1">{s.label}</p>
            </Link>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { title: 'My sessions', desc: 'View, accept, reschedule or cancel booked sessions.', action: 'Manage sessions', href: '/therapist/sessions' },
            { title: 'My availability', desc: 'Set the days and hours you are available for sessions.', action: 'Set availability', href: '/therapist/availability' },
            { title: 'My profile', desc: 'Update your photo, credentials, bio and timezone.', action: 'Edit profile', href: '/therapist/profile' },
          ].map(card => (
            <div key={card.title} className="bg-white rounded-xl p-6 shadow-sm">
              <h3 className="font-semibold text-gray-800 mb-2">{card.title}</h3>
              <p className="text-sm text-gray-500 mb-4">{card.desc}</p>
              <Link href={card.href} className="text-sm text-teal-600 font-medium hover:underline">
                {card.action} →
              </Link>
            </div>
          ))}
        </div>
      </div>
    </main>
  )
}