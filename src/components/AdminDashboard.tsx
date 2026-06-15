'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import NavBar from '@/components/NavBar'

type Therapist = {
  id: string
  status: string
  bio: string | null
  rejection_reason: string | null
  credentials_url: string | null
  profiles: {
    full_name: string
    email: string
    created_at: string
  } | null
}

export default function AdminDashboard({ therapists, isAlsoTherapist }: { therapists: Therapist[], isAlsoTherapist?: boolean }) {
  const [list, setList] = useState(therapists)
  const [loading, setLoading] = useState<string | null>(null)
  const [rejectId, setRejectId] = useState<string | null>(null)
  const [rejectReason, setRejectReason] = useState('')
  const [credentialError, setCredentialError] = useState<string | null>(null)

  const pending = list.filter(t => t.status === 'pending')
  const approved = list.filter(t => t.status === 'approved')
  const rejected = list.filter(t => t.status === 'rejected')

  const approve = async (id: string) => {
    setLoading(id)
    const supabase = createClient()
    await supabase.from('therapists').update({
      status: 'approved',
      reviewed_at: new Date().toISOString()
    }).eq('id', id)
    setList(l => l.map(t => t.id === id ? { ...t, status: 'approved' } : t))
    setLoading(null)
  }

  const reject = async () => {
    if (!rejectId) return
    setLoading(rejectId)
    const supabase = createClient()
    await supabase.from('therapists').update({
      status: 'rejected',
      rejection_reason: rejectReason,
      reviewed_at: new Date().toISOString()
    }).eq('id', rejectId)
    setList(l => l.map(t => t.id === rejectId ? { ...t, status: 'rejected', rejection_reason: rejectReason } : t))
    setRejectId(null)
    setRejectReason('')
    setLoading(null)
  }

  const viewCredential = async (therapistId: string) => {
    setCredentialError(null)
    const supabase = createClient()
    const { data, error } = await supabase.storage
      .from('credentials')
      .createSignedUrl(`${therapistId}/credential`, 60)
    if (error || !data?.signedUrl) {
      setCredentialError(therapistId)
      return
    }
    window.open(data.signedUrl, '_blank')
  }

  const statusBadge = (status: string) => {
    const styles: Record<string, string> = {
      pending: 'bg-amber-100 text-amber-700',
      approved: 'bg-teal-100 text-teal-700',
      rejected: 'bg-red-100 text-red-700',
    }
    return (
      <span className={`text-xs px-2 py-1 rounded-full font-medium ${styles[status]}`}>
        {status}
      </span>
    )
  }

  const TherapistCard = ({ t }: { t: Therapist }) => (
    <div className="bg-white rounded-xl p-6 shadow-sm">
      <div className="flex justify-between items-start mb-3">
        <div>
          <h3 className="font-semibold text-gray-800">
            {t.profiles?.full_name || 'No name provided'}
          </h3>
          <p className="text-sm text-gray-500">
            {t.profiles?.email || 'No email provided'}
          </p>
          <p className="text-xs text-gray-400 mt-1">
            Joined {t.profiles?.created_at
              ? new Date(t.profiles.created_at).toLocaleDateString('en-GB')
              : 'Unknown'}
          </p>
        </div>
        {statusBadge(t.status)}
      </div>

      {t.bio && (
        <p className="text-sm text-gray-600 mb-3 italic">"{t.bio}"</p>
      )}
      {t.rejection_reason && (
        <p className="text-sm text-red-500 mb-3">
          Rejection reason: {t.rejection_reason}
        </p>
      )}

      <div className="flex gap-2 flex-wrap items-center">
        <button
          onClick={() => viewCredential(t.id)}
          className="text-sm px-3 py-1.5 border border-gray-200 rounded-lg hover:bg-gray-50 transition">
          View credentials
        </button>
        {credentialError === t.id && (
          <span className="text-xs text-red-500">No credential uploaded yet</span>
        )}
        {t.status === 'pending' && (
        <>
          <button
            onClick={() => approve(t.id)}
            disabled={loading === t.id}
            className="text-sm px-3 py-1.5 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition disabled:opacity-50">
            {loading === t.id ? 'Saving...' : 'Approve'}
          </button>
          <button
            onClick={() => { setRejectId(t.id); setRejectReason('') }}
            className="text-sm px-3 py-1.5 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition">
            Reject
          </button>
        </>
      )}
      {t.status === 'rejected' && (
        <button
          onClick={() => approve(t.id)}
          disabled={loading === t.id}
          className="text-sm px-3 py-1.5 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition disabled:opacity-50">
          {loading === t.id ? 'Saving...' : 'Approve anyway'}
        </button>
      )}
      </div>
    </div>
  )

  const Section = ({ title, items }: { title: string, items: Therapist[] }) => (
    <div className="mb-8">
      <h3 className="text-lg font-semibold text-gray-700 mb-4">{title} ({items.length})</h3>
      <div className="space-y-4">
        {items.map(t => <TherapistCard key={t.id} t={t} />)}
      </div>
    </div>
  )

  return (
    <main className="min-h-screen bg-gray-50">
      <NavBar role="admin" fullName="Admin" isAdmin={true} />

      <div className="max-w-4xl mx-auto px-8 py-10">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Admin dashboard</h2>
        <p className="text-gray-500 mb-8">Review and approve therapist applications</p>

        <div className="grid grid-cols-3 gap-4 mb-10">
          {[
            { label: 'Pending review', value: pending.length, color: 'text-amber-600' },
            { label: 'Approved', value: approved.length, color: 'text-teal-600' },
            { label: 'Rejected', value: rejected.length, color: 'text-red-600' },
          ].map(s => (
            <div key={s.label} className="bg-white rounded-xl p-5 shadow-sm">
              <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
              <p className="text-sm text-gray-500 mt-1">{s.label}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
          {[
            //{ label: '🎵 Mindfulness', href: '/admin/mindfulness' },
            { label: '⚙️ Settings', href: '/admin/settings' },
            { label: '🧰 Tools', href: '/admin/tools' },
            { label: '👥 Therapists', href: '/admin/therapists' },
          ].map(link => (
            <a key={link.href} href={link.href}
              className="bg-white rounded-xl p-4 shadow-sm text-sm font-medium text-teal-600 hover:bg-teal-50 transition text-center">
              {link.label}
            </a>
          ))}
        </div>

        {/* Content management quick links */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-10">
          {[
            { label: '🎵 Mindfulness', href: '/admin/mindfulness' },
            { label: '🎬 Videos', href: '/admin/videos' },
            { label: '📖 Articles', href: '/admin/articles' },
            { label: '⚙️ Platform settings', href: '/admin/settings' },
          ].map(link => (
            <a key={link.href} href={link.href}
              className="bg-white rounded-xl px-4 py-3 shadow-sm text-sm font-medium text-teal-600 hover:bg-teal-50 transition text-center">
              {link.label}
            </a>
          ))}
        </div>

        {pending.length > 0 && <Section title="Pending review" items={pending} />}
        {approved.length > 0 && <Section title="Approved" items={approved} />}
        {rejected.length > 0 && <Section title="Rejected" items={rejected} />}

        {list.length === 0 && (
          <div className="text-center py-16 text-gray-400">
            No therapist applications yet
          </div>
        )}
      </div>

      {/* Reject modal — rendered OUTSIDE the card loop to prevent re-render focus loss */}
      {rejectId && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl">
            <h3 className="font-semibold text-gray-800 mb-1">Reject therapist</h3>
            <p className="text-sm text-gray-500 mb-4">
              This reason will be shown to the therapist so they know what to fix.
            </p>
            <textarea
              value={rejectReason}
              onChange={e => setRejectReason(e.target.value)}
              placeholder="e.g. Credentials unclear, please upload a higher quality scan of your licence..."
              className="w-full text-sm border border-gray-200 rounded-lg p-3 mb-4 focus:outline-none focus:ring-2 focus:ring-red-300"
              rows={4}
              autoFocus
            />
            <div className="flex gap-3">
              <button
                onClick={reject}
                disabled={!rejectReason || loading === rejectId}
                className="flex-1 bg-red-600 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-red-700 transition disabled:opacity-50">
                {loading === rejectId ? 'Saving...' : 'Confirm rejection'}
              </button>
              <button
                onClick={() => { setRejectId(null); setRejectReason('') }}
                className="flex-1 border border-gray-200 py-2.5 rounded-lg text-sm font-medium hover:bg-gray-50 transition">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}