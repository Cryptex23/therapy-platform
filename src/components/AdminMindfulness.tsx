'use client'
import { useState, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'

export default function AdminMindfulness({
  categories: initialCategories,
  tracks: initialTracks,
}: {
  categories: any[]
  tracks: any[]
}) {
  const [categories, setCategories] = useState(initialCategories)
  const [tracks, setTracks] = useState(initialTracks)
  const [newCatName, setNewCatName] = useState('')
  const [addingCat, setAddingCat] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState('')
  const [activeTab, setActiveTab] = useState<'tracks' | 'categories'>('tracks')

  // Track upload form
  const [trackForm, setTrackForm] = useState({
    title: '', description: '', category_id: '', is_published: true,
  })
  const fileRef = useRef<HTMLInputElement>(null)

  const addCategory = async () => {
    if (!newCatName.trim()) return
    setAddingCat(true)
    const supabase = createClient()
    const { data } = await supabase
      .from('mindfulness_categories')
      .insert({ name: newCatName.trim(), sort_order: categories.length })
      .select().single()
    if (data) setCategories(c => [...c, data])
    setNewCatName('')
    setAddingCat(false)
  }

  const deleteCategory = async (id: string) => {
    if (!confirm('Delete this category? Tracks in it will become uncategorised.')) return
    const supabase = createClient()
    await supabase.from('mindfulness_categories').delete().eq('id', id)
    setCategories(c => c.filter(cat => cat.id !== id))
  }

  const uploadTrack = async () => {
    const file = fileRef.current?.files?.[0]
    if (!file) { setUploadError('Please select an audio file'); return }
    if (!trackForm.title.trim()) { setUploadError('Please enter a title'); return }

    setUploading(true)
    setUploadError('')
    const supabase = createClient()

    // Upload to Supabase storage
    const ext = file.name.split('.').pop()
    const path = `mindfulness/${Date.now()}.${ext}`
    const { error: uploadErr } = await supabase.storage
      .from('mindfulness-audio')
      .upload(path, file, { contentType: file.type })

    if (uploadErr) {
      setUploadError(`Upload failed: ${uploadErr.message}`)
      setUploading(false)
      return
    }

    const { data: { publicUrl } } = supabase.storage
      .from('mindfulness-audio')
      .getPublicUrl(path)

    // Get duration from audio element
    const duration = await new Promise<number>(resolve => {
      const audio = new Audio()
      audio.onloadedmetadata = () => resolve(Math.round(audio.duration))
      audio.onerror = () => resolve(0)
      audio.src = URL.createObjectURL(file)
    })

    const { data: track } = await supabase
      .from('mindfulness_tracks')
      .insert({
        title: trackForm.title.trim(),
        description: trackForm.description.trim() || null,
        category_id: trackForm.category_id || null,
        audio_url: publicUrl,
        duration_seconds: duration,
        is_published: trackForm.is_published,
        sort_order: tracks.length,
      })
      .select().single()

    if (track) setTracks(t => [...t, track])
    setTrackForm({ title: '', description: '', category_id: '', is_published: true })
    if (fileRef.current) fileRef.current.value = ''
    setUploading(false)
  }

  const togglePublished = async (id: string, current: boolean) => {
    const supabase = createClient()
    await supabase.from('mindfulness_tracks').update({ is_published: !current }).eq('id', id)
    setTracks(t => t.map(tr => tr.id === id ? { ...tr, is_published: !current } : tr))
  }

  const deleteTrack = async (id: string, audioUrl: string) => {
    if (!confirm('Delete this track?')) return
    const supabase = createClient()
    // Extract path from URL
    const path = audioUrl.split('/mindfulness-audio/')[1]
    if (path) await supabase.storage.from('mindfulness-audio').remove([path])
    await supabase.from('mindfulness_tracks').delete().eq('id', id)
    setTracks(t => t.filter(tr => tr.id !== id))
  }

  const fmt = (s: number) => {
    if (!s) return '—'
    const m = Math.floor(s / 60)
    const sec = Math.floor(s % 60)
    return `${m}:${sec.toString().padStart(2, '0')}`
  }

  return (
    <div className="max-w-3xl mx-auto px-8 py-10">
      <h2 className="text-2xl font-bold text-gray-800 mb-2">Mindfulness content</h2>
      <p className="text-gray-500 mb-6">
        Upload audio tracks and manage categories for the{' '}
        <a href="/mindfulness" target="_blank" className="text-teal-600 hover:underline">/mindfulness</a> page.
      </p>

      {/* Tabs */}
      <div className="flex rounded-xl overflow-hidden border border-gray-200 mb-6">
        {[{ key: 'tracks', label: 'Tracks' }, { key: 'categories', label: 'Categories' }].map(tab => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key as any)}
            className={`flex-1 py-2.5 text-sm font-medium transition ${
              activeTab === tab.key ? 'bg-teal-600 text-white' : 'text-gray-500 hover:bg-gray-50'
            }`}>
            {tab.label}
          </button>
        ))}
      </div>

      {/* Categories tab */}
      {activeTab === 'categories' && (
        <div className="space-y-4">
          <div className="bg-white rounded-xl p-5 shadow-sm">
            <h3 className="font-semibold text-gray-800 mb-3">Add category</h3>
            <div className="flex gap-2">
              <input
                value={newCatName}
                onChange={e => setNewCatName(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && addCategory()}
                placeholder="e.g. Sleep, Anxiety relief, Focus..."
                className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
              <button
                type="button"
                onClick={addCategory}
                disabled={addingCat || !newCatName.trim()}
                className="bg-teal-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-teal-700 transition disabled:opacity-50">
                Add
              </button>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            {categories.length === 0 ? (
              <p className="text-center py-10 text-gray-400 text-sm">No categories yet</p>
            ) : (
              <div className="divide-y divide-gray-50">
                {categories.map(cat => (
                  <div key={cat.id} className="flex items-center justify-between px-5 py-3">
                    <p className="text-sm font-medium text-gray-700">{cat.name}</p>
                    <button
                      type="button"
                      onClick={() => deleteCategory(cat.id)}
                      className="text-xs text-red-400 hover:text-red-600 transition">
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tracks tab */}
      {activeTab === 'tracks' && (
        <div className="space-y-6">
          {/* Upload form */}
          <div className="bg-white rounded-xl p-5 shadow-sm">
            <h3 className="font-semibold text-gray-800 mb-4">Upload track</h3>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                <input
                  value={trackForm.title}
                  onChange={e => setTrackForm(f => ({ ...f, title: e.target.value }))}
                  placeholder="e.g. Body Scan Meditation"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description (optional)</label>
                <input
                  value={trackForm.description}
                  onChange={e => setTrackForm(f => ({ ...f, description: e.target.value }))}
                  placeholder="Brief description of the track..."
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                <select
                  value={trackForm.category_id}
                  onChange={e => setTrackForm(f => ({ ...f, category_id: e.target.value }))}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500">
                  <option value="">No category</option>
                  {categories.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Audio file (MP3, WAV, OGG)</label>
                <input
                  ref={fileRef}
                  type="file"
                  accept="audio/*"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="published"
                  checked={trackForm.is_published}
                  onChange={e => setTrackForm(f => ({ ...f, is_published: e.target.checked }))}
                  className="rounded text-teal-600"
                />
                <label htmlFor="published" className="text-sm text-gray-700">Publish immediately</label>
              </div>

              {uploadError && <p className="text-red-500 text-sm">{uploadError}</p>}

              <button
                type="button"
                onClick={uploadTrack}
                disabled={uploading}
                className="w-full bg-teal-600 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-teal-700 transition disabled:opacity-50">
                {uploading ? 'Uploading...' : 'Upload track'}
              </button>

              <p className="text-xs text-gray-400">
                Files are stored in Supabase storage. Make sure the{' '}
                <strong>mindfulness-audio</strong> bucket exists and is set to public.
              </p>
            </div>
          </div>

          {/* Track list */}
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            <div className="px-5 py-3 bg-gray-50 border-b border-gray-100">
              <p className="text-xs font-medium text-gray-500">{tracks.length} tracks</p>
            </div>
            {tracks.length === 0 ? (
              <p className="text-center py-10 text-gray-400 text-sm">No tracks uploaded yet</p>
            ) : (
              <div className="divide-y divide-gray-50">
                {tracks.map(track => (
                  <div key={track.id} className="flex items-center gap-3 px-5 py-3">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-700 truncate">{track.title}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-xs text-gray-400">{fmt(track.duration_seconds)}</span>
                        {track.category_id && (
                          <span className="text-xs text-teal-600">
                            {categories.find(c => c.id === track.category_id)?.name}
                          </span>
                        )}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => togglePublished(track.id, track.is_published)}
                      className={`text-xs px-2 py-1 rounded-full font-medium ${
                        track.is_published ? 'bg-teal-100 text-teal-700' : 'bg-gray-100 text-gray-500'
                      }`}>
                      {track.is_published ? 'Published' : 'Draft'}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteTrack(track.id, track.audio_url)}
                      className="text-xs text-red-400 hover:text-red-600 transition">
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
