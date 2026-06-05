'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

export default function NavBar({
  role,
  fullName,
  avatarUrl,
  isAdmin,
}: {
  role: 'client' | 'therapist' | 'admin'
  fullName?: string
  avatarUrl?: string
  isAdmin?: boolean
}) {
  const pathname = usePathname()

  const logout = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    window.location.href = '/'
  }

const therapistLinks = [
  { label: 'Dashboard', href: '/dashboard' },
  { label: 'Sessions', href: '/therapist/sessions' },
  { label: 'Availability', href: '/therapist/availability' },
  { label: 'Notes', href: '/therapist/notes' },
  { label: 'AI Notes', href: '/therapist/ai-notes' },
  { label: 'CPD', href: '/cpd' },
  { label: 'Tax', href: '/therapist/tax' },
  { label: 'Billing', href: '/therapist/billing' },
  { label: 'Partners', href: '/partners' },
  { label: 'Profile', href: '/therapist/profile' },
    //{ label: 'Tools', href: '/tools' },

  ]

  const clientLinks = [
    { label: 'Dashboard', href: '/dashboard' },
    { label: 'My matches', href: '/therapists/matched' },
    { label: 'All therapists', href: '/therapists' },
    { label: 'My sessions', href: '/client/sessions' },
    { label: 'My notes', href: '/client/notes' },
    { label: 'Profile', href: '/client/profile' },
    { label: 'My data', href: '/client/data' },
    { label: 'Tools', href: '/tools' },
    { label: 'Pay Forward', href: '/pay-forward' },
  ]

const adminLinks = [
  { label: 'Dashboard', href: '/admin' },
  { label: 'Therapists', href: '/admin/therapists' },
  { label: 'Sessions', href: '/admin/sessions' },
  { label: 'Reviews', href: '/admin/reviews' },
  { label: 'Discounts', href: '/admin/discounts' },
  { label: 'Matching', href: '/admin/matching' },
  { label: 'Plans', href: '/admin/plans' },
  { label: 'Policy', href: '/admin/policy' },
  { label: 'CPD', href: '/admin/cpd' },
  { label: 'Tenants', href: '/admin/tenants' },
  { label: 'Revenue', href: '/admin/revenue' },
  { label: 'Settings', href: '/admin/settings' },
]

  const links =
    role === 'admin' ? adminLinks :
    role === 'therapist' ? therapistLinks :
    clientLinks

  const isOnAdminPage = pathname.startsWith('/admin')

  return (
    <nav className="bg-white shadow-sm sticky top-0 z-40">
      <div className="px-6 py-3 flex justify-between items-center">

        <div className="flex items-center gap-4">
          <Link href={role === 'admin' ? '/admin' : '/dashboard'}
            className="text-lg font-semibold text-teal-700 shrink-0">
            TherapyConnect
          </Link>
          <div className="flex items-center gap-1">
            {links.map(link => (
              <Link
                key={link.href}
                href={link.href}
                className={`px-3 py-1.5 rounded-lg text-sm transition whitespace-nowrap ${
                  pathname === link.href
                    ? 'bg-teal-50 text-teal-700 font-medium'
                    : 'text-gray-500 hover:text-teal-600 hover:bg-gray-50'
                }`}>
                {link.label}
              </Link>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {avatarUrl ? (
            <img src={avatarUrl} alt="avatar"
              className="w-8 h-8 rounded-full object-cover border border-gray-200" />
          ) : (
            <div className="w-8 h-8 rounded-full bg-teal-100 flex items-center justify-center shrink-0">
              <span className="text-sm text-teal-600 font-medium">
                {fullName?.[0]?.toUpperCase() || '?'}
              </span>
            </div>
          )}
          <span className="text-sm text-gray-500">{fullName}</span>

          {/* Role badge + switcher */}
          {isAdmin && !isOnAdminPage && (
            <a href="/admin"
              className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded-full hover:bg-purple-200 transition cursor-pointer">
              Switch to Admin
            </a>
          )}
            {isAdmin && isOnAdminPage && (
            <a href="/dashboard"
                className="text-xs bg-teal-100 text-teal-700 px-2 py-1 rounded-full hover:bg-teal-200 transition cursor-pointer">
                Switch to Therapist
            </a>
            )}
          
          {!isAdmin && role === 'therapist' && (
            <span className="text-xs bg-teal-100 text-teal-700 px-2 py-1 rounded-full">
              Therapist
            </span>
          )}
          {!isAdmin && role === 'client' && (
            <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full">
              Client
            </span>
          )}

          <button onClick={logout}
            className="text-sm text-gray-500 hover:text-red-500 transition ml-1 border border-gray-200 px-3 py-1.5 rounded-lg hover:border-red-200 hover:bg-red-50">
            Log out
          </button>
        </div>
      </div>
    </nav>
  )
}