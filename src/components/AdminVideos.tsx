'use client'
import { useState, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'

const VIDEO_TYPES = [
  { key: 'youtube', label: '▶ YouTube link' },
  { key: 'vimeo', label: '▶ Vimeo link' },
  { key: 'upload', label: '📁 Upload file' },
]

const CATEGORY_TYPES = [
  { key: 'exercise', label: '🏃 Exercise & movement' },
  { key: 'therapist', label: '🧑‍⚕️ Therapist talks' },
  { key: 'motivation', label: '✨ Motivation & inspiration' },
]

const emptyForm = {
  title: '', description: '', category_id: '',
  video_type: 'youtube', video_url: '', is_published: true,
}

export default function AdminVideos({
  categories: initialCategories,
  videos: initialVideos,
}: {
  categories: any[]
  videos: any[]
}) {
  const [categories, setCategories] = useState(initialCategories)
  const [videos, setVideos] = useState(initialVideos)
  const [activeTab, setActiveTab] = useState<'videos' | 'categories'>('videos')
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const thumbRef = useRef<HTMLInputElement>(null)

  const [form, setForm] = useState(emptyForm)
  const [newCat, setNewCat] = useState({ name: '', type: 'exercise' })

  const addCategory = async () => {
    if (!newCat.name.trim()) return
    const supabase = createClient()
    const { data } = await supabase
      .from('video_categories')
      .insert({ name: newCat.name.trim(), type: newCat.type, sort_order: categories.length })
      .select().single()
    if (data) setCategories(c => [...c, data])
    setNewCat({ name: '', type: 'exercise' })
  }

  const deleteCategory = async (id: string) => {
    if (!confirm('Delete this category?')) return
    const supabase = createClient()
    await supabase.from('video_categories').delete().eq('id', id)
    setCategories(c => c.filter(cat => cat.id !== id))
  }

  const startEdit = (video: any) => {
    setEditingId(video.id)
    setForm({
      title: video.title || '',
      description: video.description || '',
      category_id: video.category_id || '',
      video_type: video.video_type || 'youtube',
      video_url: video.video_type !== 'upload' ? (video.video_url || '') : '',
      is_published: video.is_published,
    })
    setError('')
    if (fileRef.current) fileRef.current.value = ''
    if (thumbRef.current) thumbRef.current.value = ''
  }

  const cancelEdit = () => {
    setEditingId(null)
    setForm(emptyForm)
    setError('')
    if (fileRef.current) fileRef.current.value = ''
    if (thumbRef.current) thumbRef.current.value = ''
  }

  const saveVideo = async () => {
    if (!form.title.trim()) { setError('Please enter a title'); return }
    if (form.video_type !== 'upload' && !form.video_url.trim()) { setError('Please enter a URL'); return }

    const isEditingUploadType = editingId && form.video_type === 'upload'
    const newFile = fileRef.current?.files?.[0]
    if (form.video_type === 'upload' && !editingId && !newFile) {
      setError('Please select a video file')
      return
    }

    setUploading(true)
    setError('')
    const supabase = createClient()

    let videoUrl = form.video_url
    let thumbnailUrl: string | null = null

    // Upload new video file if provided (for new videos, or replacing an upload-type video)
    if (form.video_type === 'upload' && newFile) {
      const ext = newFile.name.split('.').pop()
      const path = `videos/${Date.now()}.${ext}`
      const { error: upErr } = await supabase.storage.from('videos').upload(path, newFile, { contentType: newFile.type })
      if (upErr) { setError(`Upload failed: ${upErr.message}`); setUploading(false); return }
      const { data: { publicUrl } } = supabase.storage.from('videos').getPublicUrl(path)
      videoUrl = publicUrl
    } else if (isEditingUploadType && !newFile) {
      // Keep existing upload URL
      const existing = videos.find(v => v.id === editingId)
      videoUrl = existing?.video_url || ''
    }

    // Upload thumbnail if provided
    const thumbFile = thumbRef.current?.files?.[0]
    if (thumbFile) {
      const ext = thumbFile.name.split('.').pop()
      const path = `thumbnails/${Date.now()}.${ext}`
      const { error: thumbErr } = await supabase.storage.from('videos').upload(path, thumbFile, { contentType: thumbFile.type })
      if (!thumbErr) {
        const { data: { publicUrl } } = supabase.storage.from('videos').getPublicUrl(path)
        thumbnailUrl = publicUrl
      }
    }

    const payload: any = {
      title: form.title.trim(),
      description: form.description.trim() || null,
      category_id: form.category_id || null,
      video_type: form.video_type,
      video_url: videoUrl,
      is_published: form.is_published,
    }
    if (thumbnailUrl) payload.thumbnail_url = thumbnailUrl

    if (editingId) {
      const { data } = await supabase.from('videos').update(payload).eq('id', editingId).select().single()
      if (data) setVideos(v => v.map(vid => vid.id === editingId ? data : vid))
      setEditingId(null)
    } else {
      const { data } = await supabase
        .from('videos')
        .insert({ ...payload, sort_order: videos.length })
        .select().single()
      if (data) setVideos(v => [...v, data])
    }

    setForm(emptyForm)
    if (fileRef.current) fileRef.current.value = ''
    if (thumbRef.current) thumbRef.current.value = ''
    setUploading(false)
  }

  const togglePublished = async (id: string, current: boolean) => {
    const supabase = createClient()
    await supabase.from('videos').update({ is_published: !current }).eq('id', id)
    setVideos(v => v.map(vid => vid.id === id ? { ...vid, is_published: !current } : vid))
  }

  const deleteVideo = async (id: string) => {
    if (!confirm('Delete this video?')) return
    const supabase = createClient()
    await supabase.from('videos').delete().eq('id', id)
    setVideos(v => v.filter(vid => vid.id !== id))
    if (editingId === id) cancelEdit()
  }

  return (
    <div className="max-w-3xl mx-auto px-8 py-10">
      <h2 className="text-2xl font-bold text-gray-800 mb-2">Video content</h2>
      <p className="text-gray-500 mb-6">
        Manage videos for the{' '}
        <a href="/videos" target="_blank" className="text-teal-600 hover:underline">/videos</a> page.
      </p>

      <div className="flex rounded-xl overflow-hidden border border-gray-200 mb-6">
        {[{ key: 'videos', label: 'Videos' }, { key: 'categories', label: 'Categories' }].map(tab => (
          <button key={tab.key} type="button"
            onClick={() => setActiveTab(tab.key as any)}
            className={`flex-1 py-2.5 text-sm font-medium transition ${
              activeTab === tab.key ? 'bg-teal-600 text-white' : 'text-gray-500 hover:bg-gray-50'
            }`}>
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'categories' && (
        <div className="space-y-4">
          <div className="bg-white rounded-xl p-5 shadow-sm space-y-3">
            <h3 className="font-semibold text-gray-800">Add category</h3>
            <input value={newCat.name} onChange={e => setNewCat(n => ({ ...n, name: e.target.value }))}
              placeholder="Category name"
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
            <select value={newCat.type} onChange={e => setNewCat(n => ({ ...n, type: e.target.value }))}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500">
              {CATEGORY_TYPES.map(t => <option key={t.key} value={t.key}>{t.label}</option>)}
            </select>
            <button type="button" onClick={addCategory}
              className="w-full bg-teal-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-teal-700 transition">
              Add category
            </button>
          </div>

          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            {categories.length === 0 ? (
              <p className="text-center py-10 text-gray-400 text-sm">No categories yet</p>
            ) : categories.map(cat => (
              <div key={cat.id} className="flex items-center justify-between px-5 py-3 border-b border-gray-50 last:border-0">
                <div>
                  <p className="text-sm font-medium text-gray-700">{cat.name}</p>
                  <p className="text-xs text-gray-400">{CATEGORY_TYPES.find(t => t.key === cat.type)?.label}</p>
                </div>
                <button type="button" onClick={() => deleteCategory(cat.id)}
                  className="text-xs text-red-400 hover:text-red-600">Delete</button>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'videos' && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl p-5 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-gray-800">
                {editingId ? 'Edit video' : 'Add video'}
              </h3>
              {editingId && (
                <button type="button" onClick={cancelEdit}
                  className="text-xs text-gray-400 hover:text-gray-600">Cancel edit</button>
              )}
            </div>

            <input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
              placeholder="Title"
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />

            <input value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              placeholder="Description (optional)"
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />

            <select value={form.category_id} onChange={e => setForm(f => ({ ...f, category_id: e.target.value }))}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500">
              <option value="">No category</option>
              {categories.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
            </select>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Video type</label>
              <div className="flex gap-2 flex-wrap">
                {VIDEO_TYPES.map(t => (
                  <button key={t.key} type="button"
                    onClick={() => setForm(f => ({ ...f, video_type: t.key }))}
                    disabled={!!editingId}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition disabled:opacity-50 disabled:cursor-not-allowed ${
                      form.video_type === t.key ? 'bg-teal-600 text-white border-teal-600' : 'border-gray-200 text-gray-600'
                    }`}>
                    {t.label}
                  </button>
                ))}
              </div>
              {editingId && (
                <p className="text-xs text-gray-400 mt-1">Video type cannot be changed when editing.</p>
              )}
            </div>

            {form.video_type !== 'upload' ? (
              <input value={form.video_url} onChange={e => setForm(f => ({ ...f, video_url: e.target.value }))}
                placeholder={form.video_type === 'youtube' ? 'https://youtube.com/watch?v=...' : 'https://vimeo.com/...'}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
            ) : (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Video file (MP4, WebM) {editingId && <span className="text-gray-400">— leave empty to keep current file</span>}
                </label>
                <input ref={fileRef} type="file" accept="video/*"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {editingId ? 'Replace thumbnail (optional)' : 'Custom thumbnail (optional)'}
              </label>
              <input ref={thumbRef} type="file" accept="image/*"
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
              <p className="text-xs text-gray-400 mt-1">YouTube thumbnails are fetched automatically if not provided.</p>
            </div>

            <div className="flex items-center gap-2">
              <input type="checkbox" id="vpub" checked={form.is_published}
                onChange={e => setForm(f => ({ ...f, is_published: e.target.checked }))}
                className="rounded text-teal-600" />
              <label htmlFor="vpub" className="text-sm text-gray-700">Published</label>
            </div>

            {error && <p className="text-red-500 text-sm">{error}</p>}

            <div className="flex gap-2">
              <button type="button" onClick={saveVideo} disabled={uploading}
                className="flex-1 bg-teal-600 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-teal-700 transition disabled:opacity-50">
                {uploading ? 'Saving...' : editingId ? 'Save changes' : 'Add video'}
              </button>
              {editingId && (
                <button type="button" onClick={cancelEdit}
                  className="px-5 py-2.5 border border-gray-200 rounded-lg text-sm hover:bg-gray-50 transition">
                  Cancel
                </button>
              )}
            </div>
            <p className="text-xs text-gray-400">For uploaded videos, create a <strong>videos</strong> bucket in Supabase Storage and set it to public.</p>
          </div>

          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            <div className="px-5 py-3 bg-gray-50 border-b border-gray-100">
              <p className="text-xs font-medium text-gray-500">{videos.length} videos</p>
            </div>
            {videos.length === 0 ? (
              <p className="text-center py-10 text-gray-400 text-sm">No videos yet</p>
            ) : videos.map(v => (
              <div key={v.id} className={`flex items-center gap-3 px-5 py-3 border-b border-gray-50 last:border-0 ${
                editingId === v.id ? 'bg-teal-50' : ''
              }`}>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-700 truncate">{v.title}</p>
                  <p className="text-xs text-gray-400">{v.video_type} · {categories.find(c => c.id === v.category_id)?.name || 'No category'}</p>
                </div>
                <button type="button" onClick={() => togglePublished(v.id, v.is_published)}
                  className={`text-xs px-2 py-1 rounded-full font-medium ${
                    v.is_published ? 'bg-teal-100 text-teal-700' : 'bg-gray-100 text-gray-500'
                  }`}>
                  {v.is_published ? 'Published' : 'Draft'}
                </button>
                <button type="button" onClick={() => startEdit(v)}
                  className="text-xs text-teal-600 hover:text-teal-700">Edit</button>
                <button type="button" onClick={() => deleteVideo(v.id)}
                  className="text-xs text-red-400 hover:text-red-600">Delete</button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
