'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function DeleteAccountModal({
  role,
  onClose,
}: {
  role: string
  onClose: () => void
}) {
  const router = useRouter()
  const [confirmation, setConfirmation] = useState('')
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState('')

  const handleDelete = async () => {
    if (confirmation !== 'DELETE MY ACCOUNT') {
      setError('Please type DELETE MY ACCOUNT exactly')
      return
    }
    setDeleting(true)
    const res = await fetch('/api/account/delete', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ confirmation }),
    })
    const data = await res.json()
    if (data.error) {
      setError(data.error)
      setDeleting(false)
      return
    }
    router.push('/?deleted=true')
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 px-4">
      <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-xl">
        <h2 className="text-xl font-bold text-red-600 mb-2">Delete account</h2>

        <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-4">
          <p className="text-sm font-semibold text-red-700 mb-2">
            ⚠ This action is permanent and irreversible
          </p>
          <ul className="text-xs text-red-600 space-y-1">
            <li>• Your profile will be permanently deleted</li>
            <li>• All {role === 'therapist' ? 'session history and client records' : 'booking history'} will be deleted</li>
            {role === 'therapist' && (
              <li>• Any upcoming confirmed sessions will be cancelled</li>
            )}
            <li>• Payment history records will be deleted from our platform</li>
            <li>• This cannot be undone under any circumstances</li>
          </ul>
        </div>

        {role === 'therapist' && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 mb-4 text-xs text-amber-700">
            <strong>Note:</strong> As a data controller, you should retain your own copies of
            client records for the period required by your professional body (typically 7 years)
            before deleting your account. Export your data first.
          </div>
        )}

        <p className="text-sm text-gray-600 mb-3">
          Type <strong>DELETE MY ACCOUNT</strong> to confirm:
        </p>
        <input
          value={confirmation}
          onChange={e => setConfirmation(e.target.value)}
          placeholder="DELETE MY ACCOUNT"
          className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm mb-3 focus:outline-none focus:ring-2 focus:ring-red-400 font-mono"
        />

        {error && <p className="text-red-500 text-sm mb-3">{error}</p>}

        <div className="flex gap-3">
          <button
            onClick={handleDelete}
            disabled={deleting || confirmation !== 'DELETE MY ACCOUNT'}
            className="flex-1 bg-red-600 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-red-700 transition disabled:opacity-50">
            {deleting ? 'Deleting...' : 'Permanently delete account'}
          </button>
          <button onClick={onClose}
            className="flex-1 border border-gray-200 py-2.5 rounded-lg text-sm hover:bg-gray-50 transition">
            Cancel
          </button>
        </div>
      </div>
    </div>
  )
}