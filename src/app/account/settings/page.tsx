'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import NavBar from '@/components/NavBar'
import DeleteAccountModal from '@/components/DeleteAccountModal'

const PRONOUNS_OPTIONS = [
  'he/him', 'she/her', 'they/them', 'he/they', 'she/they',
  'xe/xem', 'prefer not to say', 'other',
]

const GENDER_OPTIONS = [
  'Man', 'Woman', 'Non-binary', 'Genderqueer', 'Genderfluid',
  'Agender', 'Prefer not to say', 'Other',
]

export default function AccountSettings({
  profile,
  email: initialEmail,
}: {
  profile: any
  email: string
}) {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<'profile' | 'security' | 'danger'>('profile')

  // Profile fields
  const [fullName, setFullName] = useState(profile.full_name || '')
  const [pronouns, setPronouns] = useState(profile.pronouns || '')
  const [customPronouns, setCustomPronouns] = useState('')
  const [gender, setGender] = useState(profile.gender || '')
  const [customGender, setCustomGender] = useState('')
  const [phone, setPhone] = useState(profile.phone || '')
  const [savingProfile, setSavingProfile] = useState(false)
  const [profileSaved, setProfileSaved] = useState(false)

  // Email change
  const [newEmail, setNewEmail] = useState('')
  const [emailPassword, setEmailPassword] = useState('')
  const [savingEmail, setSavingEmail] = useState(false)
  const [emailSaved, setEmailSaved] = useState(false)
  const [emailError, setEmailError] = useState('')

  // Password change
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [savingPassword, setSavingPassword] = useState(false)
  const [passwordSaved, setPasswordSaved] = useState(false)
  const [passwordError, setPasswordError] = useState('')

  // Delete modal
  const [showDelete, setShowDelete] = useState(false)

  const handleSaveProfile = async () => {
    setSavingProfile(true)
    const supabase = createClient()
    const finalPronouns = pronouns === 'other' ? customPronouns : pronouns
    const finalGender = gender === 'Other' ? customGender : gender
    await supabase.from('profiles').update({
      full_name: fullName,
      pronouns: finalPronouns || null,
      gender: finalGender || null,
      phone: phone || null,
    }).eq('id', profile.id)
    setProfileSaved(true)
    setSavingProfile(false)
    setTimeout(() => setProfileSaved(false), 3000)
  }

  const handleChangeEmail = async () => {
    setEmailError('')
    setSavingEmail(true)
    const supabase = createClient()
    const { error } = await supabase.auth.updateUser({ email: newEmail })
    if (error) { setEmailError(error.message); setSavingEmail(false); return }
    setEmailSaved(true)
    setSavingEmail(false)
  }

  const handleChangePassword = async () => {
    setPasswordError('')
    if (newPassword !== confirmPassword) {
      setPasswordError('Passwords do not match')
      return
    }
    if (newPassword.length < 8) {
      setPasswordError('Password must be at least 8 characters')
      return
    }
    setSavingPassword(true)
    const supabase = createClient()
    const { error } = await supabase.auth.updateUser({ password: newPassword })
    if (error) { setPasswordError(error.message); setSavingPassword(false); return }
    setPasswordSaved(true)
    setCurrentPassword('')
    setNewPassword('')
    setConfirmPassword('')
    setSavingPassword(false)
    setTimeout(() => setPasswordSaved(false), 3000)
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <NavBar
        role={profile.role}
        fullName={profile.full_name || initialEmail}
        avatarUrl={profile.avatar_url}
      />

      {showDelete && (
        <DeleteAccountModal role={profile.role} onClose={() => setShowDelete(false)} />
      )}

      <div className="max-w-2xl mx-auto px-8 py-10">
        <h2 className="text-2xl font-bold text-gray-800 mb-8">Account settings</h2>

        {/* Tabs */}
        <div className="flex rounded-xl overflow-hidden border border-gray-200 mb-6">
          {[
            { key: 'profile', label: 'Profile details' },
            { key: 'security', label: 'Email & password' },
            { key: 'danger', label: 'Delete account' },
          ].map(tab => (
            <button key={tab.key}
              onClick={() => setActiveTab(tab.key as any)}
              className={`flex-1 py-2.5 text-sm font-medium transition ${
                activeTab === tab.key
                  ? 'bg-teal-600 text-white'
                  : 'text-gray-500 hover:bg-gray-50'
              }`}>
              {tab.label}
            </button>
          ))}
        </div>

        {/* Profile details tab */}
        {activeTab === 'profile' && (
          <div className="bg-white rounded-xl p-6 shadow-sm space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Full name</label>
              <input value={fullName} onChange={e => setFullName(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Phone number</label>
              <input value={phone} onChange={e => setPhone(e.target.value)}
                placeholder="+44 7700 000000"
                className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Pronouns</label>
              <select value={pronouns} onChange={e => setPronouns(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500">
                <option value="">Prefer not to say / not specified</option>
                {PRONOUNS_OPTIONS.map(p => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
              {pronouns === 'other' && (
                <input value={customPronouns} onChange={e => setCustomPronouns(e.target.value)}
                  placeholder="Enter your pronouns"
                  className="mt-2 w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Gender</label>
              <select value={gender} onChange={e => setGender(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500">
                <option value="">Prefer not to say / not specified</option>
                {GENDER_OPTIONS.map(g => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
              {gender === 'Other' && (
                <input value={customGender} onChange={e => setCustomGender(e.target.value)}
                  placeholder="Enter your gender"
                  className="mt-2 w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
              )}
            </div>

            <button onClick={handleSaveProfile} disabled={savingProfile}
              className="w-full bg-teal-600 text-white py-2.5 rounded-lg font-medium hover:bg-teal-700 transition disabled:opacity-50">
              {savingProfile ? 'Saving...' : profileSaved ? '✓ Saved!' : 'Save profile details'}
            </button>
          </div>
        )}

        {/* Security tab */}
        {activeTab === 'security' && (
          <div className="space-y-5">

            {/* Change email */}
            <div className="bg-white rounded-xl p-6 shadow-sm">
              <h3 className="font-semibold text-gray-800 mb-1">Change email address</h3>
              <p className="text-xs text-gray-500 mb-4">
                Current: <strong>{initialEmail}</strong>
              </p>
              {emailSaved ? (
                <div className="bg-teal-50 border border-teal-200 rounded-lg p-3 text-sm text-teal-700">
                  ✓ Confirmation sent to {newEmail}. Click the link in your email to confirm the change.
                </div>
              ) : (
                <div className="space-y-3">
                  <input type="email" value={newEmail} onChange={e => setNewEmail(e.target.value)}
                    placeholder="New email address"
                    className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
                  {emailError && <p className="text-red-500 text-sm">{emailError}</p>}
                  <button onClick={handleChangeEmail} disabled={savingEmail || !newEmail}
                    className="w-full bg-teal-600 text-white py-2.5 rounded-lg font-medium hover:bg-teal-700 transition disabled:opacity-50">
                    {savingEmail ? 'Sending confirmation...' : 'Change email'}
                  </button>
                </div>
              )}
            </div>

            {/* Change password */}
            <div className="bg-white rounded-xl p-6 shadow-sm">
              <h3 className="font-semibold text-gray-800 mb-4">Change password</h3>
              <div className="space-y-3">
                <input type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)}
                  placeholder="New password (min 8 characters)"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
                <input type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)}
                  placeholder="Confirm new password"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
                {passwordError && <p className="text-red-500 text-sm">{passwordError}</p>}
                {passwordSaved && <p className="text-teal-600 text-sm">✓ Password updated successfully</p>}
                <button onClick={handleChangePassword}
                  disabled={savingPassword || !newPassword || !confirmPassword}
                  className="w-full bg-teal-600 text-white py-2.5 rounded-lg font-medium hover:bg-teal-700 transition disabled:opacity-50">
                  {savingPassword ? 'Updating...' : 'Update password'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Danger zone */}
        {activeTab === 'danger' && (
          <div className="bg-white rounded-xl p-6 shadow-sm border border-red-100">
            <h3 className="font-semibold text-red-700 mb-2">Delete account</h3>
            <p className="text-sm text-gray-500 mb-6">
              Permanently delete your account and all associated data.
              This includes your profile, booking history, notes, and any saved data.
              This action is completely irreversible.
            </p>
            {profile.role === 'therapist' && (
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mb-4 text-xs text-amber-700">
                As a therapist and data controller, ensure you have exported or retained
                copies of any client records you are legally required to keep before deleting.
              </div>
            )}
            <button onClick={() => setShowDelete(true)}
              className="bg-red-600 text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-red-700 transition">
              Delete my account permanently
            </button>
          </div>
        )}
      </div>
    </main>
  )
}
