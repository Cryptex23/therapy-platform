'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'

export default function AvatarUpload({
  userId,
  existingUrl,
  onUpload,
}: {
  userId: string
  existingUrl?: string | null
  onUpload: (url: string) => void
}) {
  const [uploading, setUploading] = useState(false)
  const [preview, setPreview] = useState<string | null>(existingUrl || null)
  const [error, setError] = useState('')

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (file.size > 2 * 1024 * 1024) {
      setError('Image must be under 2MB')
      return
    }

    setUploading(true)
    setError('')

    const supabase = createClient()
    const ext = file.name.split('.').pop()
    const path = `${userId}/avatar.${ext}`

    const { error: uploadError } = await supabase.storage
      .from('avatars')
      .upload(path, file, { upsert: true })

    if (uploadError) {
      setError('Upload failed. Please try again.')
      setUploading(false)
      return
    }

    const { data } = supabase.storage.from('avatars').getPublicUrl(path)
    const publicUrl = data.publicUrl + '?t=' + Date.now()

    await supabase
      .from('profiles')
      .update({ avatar_url: publicUrl })
      .eq('id', userId)

    setPreview(publicUrl)
    onUpload(publicUrl)
    setUploading(false)
  }

  return (
    <div className="flex items-center gap-4">
      <div className="relative">
        {preview ? (
          <img
            src={preview}
            alt="Profile picture"
            className="w-20 h-20 rounded-full object-cover border-2 border-gray-200"
          />
        ) : (
          <div className="w-20 h-20 rounded-full bg-teal-100 flex items-center justify-center border-2 border-gray-200">
            <span className="text-2xl text-teal-600">?</span>
          </div>
        )}
        {uploading && (
          <div className="absolute inset-0 rounded-full bg-black bg-opacity-40 flex items-center justify-center">
            <span className="text-white text-xs">...</span>
          </div>
        )}
      </div>

      <div>
        <label className="cursor-pointer">
          <span className="text-sm px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition text-gray-600">
            {uploading ? 'Uploading...' : preview ? 'Change photo' : 'Upload photo'}
          </span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleUpload}
            disabled={uploading}
            className="hidden"
          />
        </label>
        <p className="text-xs text-gray-400 mt-1">JPG, PNG or WebP — max 2MB</p>
        {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
      </div>
    </div>
  )
}