'use client'
import Link from 'next/link'
import NavBar from '@/components/NavBar'

export default function ClientDashboard({
  profile,
  upcomingSessions,
  totalSessions,
  nextSession,
}: {
  profile: any
  upcomingSessions: number
  totalSessions: number
  nextSession?: { id: any; scheduled_at: any; status: any } | null
}) {
  const nextSessionDate = nextSession
    ? new Date(nextSession.scheduled_at).toLocaleDateString('en-GB', {
        weekday: 'short', day: 'numeric', month: 'short',
      })
    : null

  const nextSessionTime = nextSession
    ? new Date(nextSession.scheduled_at).toLocaleTimeString('en-GB', {
        hour: '2-digit', minute: '2-digit',
      })
    : null

  return (
    <main className="min-h-screen bg-gray-50">
      <NavBar role="client" fullName={profile.full_name || profile.email} avatarUrl={profile.avatar_url} />

      <div className="max-w-5xl mx-auto px-8 py-10">
        <h2 className="text-2xl font-bold text-gray-800 mb-8">
          Welcome back{profile.full_name ? `, ${profile.full_name.split(' ')[0]}` : ''}
        </h2>

        {nextSession && (
          <div className="bg-teal-50 border border-teal-200 rounded-xl p-4 mb-8 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-teal-800">Next session</p>
              <p className="text-teal-700 font-semibold">{nextSessionDate} at {nextSessionTime}</p>
              <p className="text-xs text-teal-500 mt-0.5 capitalize">{nextSession.status}</p>
            </div>
            <Link href="/client/sessions"
              className="text-sm bg-teal-600 text-white px-4 py-2 rounded-lg hover:bg-teal-700 transition font-medium">
              View →
            </Link>
          </div>
        )}

        <div className="grid grid-cols-2 gap-6 md:grid-cols-4 mb-10">
          {[
            { label: 'Upcoming sessions', value: upcomingSessions.toString() },
            { label: 'Total sessions', value: totalSessions.toString() },
            { label: 'Notes written', value: '—' },
            { label: 'My therapist', value: '—' },
          ].map(s => (
            <div key={s.label} className="bg-white rounded-xl p-5 shadow-sm">
              <p className="text-2xl font-bold text-teal-600">{s.value}</p>
              <p className="text-sm text-gray-500 mt-1">{s.label}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { title: 'Find your therapist', desc: 'Complete your intake form and get AI-matched to the right therapist.', action: 'Get matched', href: '/client/intake' },
            { title: 'My sessions', desc: 'See all your past and upcoming sessions.', action: 'View sessions', href: '/client/sessions' },
            { title: 'Mental health tools', desc: 'Free assessments and exercises — PHQ-9, GAD-7, personality tests and more.', action: 'Open tools', href: '/tools' },
            { title: 'My profile', desc: 'Update your photo, name and timezone.', action: 'Edit profile', href: '/client/profile' },
            { title: 'Pay Forward', desc: 'Help fund therapy for those who cannot afford it.', action: 'Contribute', href: '/pay-forward' },
            { title: 'Account settings', desc: 'Change password, email, pronouns and more.', action: 'Settings', href: '/account/settings' },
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