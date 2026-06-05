'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import AvatarUpload from '@/components/AvatarUpload'
import { COMMON_TIMEZONES } from '@/lib/timezone'
import DeleteAccountModal from '@/components/DeleteAccountModal'
// in the component:


export default function ClientProfileForm({ profile }: { profile: any }) {
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [fullName, setFullName] = useState(profile.full_name || '')
  const [phone, setPhone] = useState(profile.phone || '')
  const [timezone, setTimezone] = useState(profile.timezone || 'Europe/London')
  const [avatarUrl, setAvatarUrl] = useState(profile.avatar_url || null)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    const supabase = createClient()

    const { error } = await supabase
      .from('profiles')
      .update({ full_name: fullName, phone, timezone })
      .eq('id', profile.id)

    if (error) {
      setError('Failed to save. Please try again.')
      setSaving(false)
      return
    }

    setSaved(true)
    setSaving(false)
    setTimeout(() => setSaved(false), 3000)
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm px-8 py-4 flex justify-between items-center">
        <h1 className="text-lg font-semibold text-teal-700">TherapyConnect</h1>
        <a href="/dashboard" className="text-sm text-gray-500 hover:text-teal-600 transition">
          ← Back to dashboard
        </a>
      </nav>

      <div className="max-w-2xl mx-auto px-8 py-10">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">My profile</h2>

        <form onSubmit={handleSave} className="space-y-6 bg-white rounded-xl p-6 shadow-sm">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Profile photo
            </label>
            <AvatarUpload
              userId={profile.id}
              existingUrl={avatarUrl}
              onUpload={(url) => setAvatarUrl(url)}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Full name
            </label>
            <input
              value={fullName}
              onChange={e => setFullName(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
              placeholder="Your full name"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Phone number <span className="text-gray-400 font-normal">(for session reminders)</span>
            </label>
            <input
              value={phone}
              onChange={e => setPhone(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
              placeholder="+44 7700 000000"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Your timezone
            </label>
            <select
              value={timezone}
              onChange={e => setTimezone(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500">
              {COMMON_TIMEZONES.map(tz => (
                <option key={tz.value} value={tz.value}>{tz.label}</option>
              ))}
            </select>
          </div>

          {error && <p className="text-red-500 text-sm">{error}</p>}

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-teal-600 text-white py-2.5 rounded-lg font-medium hover:bg-teal-700 transition disabled:opacity-50">
            {saving ? 'Saving...' : saved ? '✓ Saved!' : 'Save profile'}
          </button>
        </form>
      </div>
      {showDeleteModal && (
        <DeleteAccountModal role="client" onClose={() => setShowDeleteModal(false)} />
      )}

      <div className="max-w-2xl mx-auto px-8 pb-10">
        <div className="bg-white rounded-xl p-5 shadow-sm border border-red-100">
          <h3 className="font-semibold text-red-700 mb-2">Delete account</h3>
          <p className="text-sm text-gray-500 mb-4">
            Permanently delete your account and all associated data.
            This cannot be undone.
          </p>
          <button onClick={() => setShowDeleteModal(true)}
            className="text-sm text-red-600 border border-red-200 px-4 py-2 rounded-lg hover:bg-red-50 transition">
            Delete my account
          </button>
        </div>
      </div>      
    </main>
  )
}