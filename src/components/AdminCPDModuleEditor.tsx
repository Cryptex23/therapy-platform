'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import NavBar from '@/components/NavBar'

const MODULE_TYPES = [
  { value: 'video', label: '🎥 Video', desc: 'YouTube or Vimeo embedded video' },
  { value: 'text', label: '📝 Text', desc: 'Written content, articles, notes' },
  { value: 'quiz', label: '❓ Quiz', desc: 'Multiple choice questions' },
  { value: 'reflection', label: '✏️ Reflection', desc: 'Written reflection prompt' },
  { value: 'download', label: '📄 Download', desc: 'Downloadable resource or worksheet' },
]

export default function AdminCPDModuleEditor({ course, modules: initialModules }: any) {
  const [modules, setModules] = useState(initialModules)
  const [showAddForm, setShowAddForm] = useState(false)
  const [saving, setSaving] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState({
    title: '',
    description: '',
    module_type: 'video',
    video_url: '',
    video_provider: 'youtube',
    video_duration_minutes: '',
    content: '',
    download_url: '',
    is_free_preview: false,
  })

  const update = (field: string, value: any) =>
    setForm(f => ({ ...f, [field]: value }))

  const handleSaveModule = async () => {
    if (!form.title) return
    setSaving(true)
    const supabase = createClient()

    const payload = {
      course_id: course.id,
      title: form.title,
      description: form.description || null,
      module_type: form.module_type,
      video_url: form.video_url || null,
      video_provider: form.module_type === 'video' ? form.video_provider : null,
      video_duration_minutes: form.video_duration_minutes
        ? parseInt(form.video_duration_minutes)
        : null,
      content: form.content || null,
      download_url: form.download_url || null,
      is_free_preview: form.is_free_preview,
      display_order: modules.length,
    }

    if (editingId) {
      const { data } = await supabase
        .from('cpd_modules')
        .update(payload)
        .eq('id', editingId)
        .select()
        .single()
      if (data) setModules((m: any[]) => m.map(mod => mod.id === editingId ? data : mod))
      setEditingId(null)
    } else {
      const { data } = await supabase
        .from('cpd_modules')
        .insert(payload)
        .select()
        .single()
      if (data) setModules((m: any[]) => [...m, data])
    }

    setForm({
      title: '', description: '', module_type: 'video', video_url: '',
      video_provider: 'youtube', video_duration_minutes: '', content: '',
      download_url: '', is_free_preview: false,
    })
    setShowAddForm(false)
    setSaving(false)
  }

  const deleteModule = async (id: string) => {
    const supabase = createClient()
    await supabase.from('cpd_modules').delete().eq('id', id)
    setModules((m: any[]) => m.filter(mod => mod.id !== id))
  }

  const startEdit = (mod: any) => {
    setForm({
      title: mod.title,
      description: mod.description || '',
      module_type: mod.module_type,
      video_url: mod.video_url || '',
      video_provider: mod.video_provider || 'youtube',
      video_duration_minutes: mod.video_duration_minutes?.toString() || '',
      content: mod.content || '',
      download_url: mod.download_url || '',
      is_free_preview: mod.is_free_preview,
    })
    setEditingId(mod.id)
    setShowAddForm(true)
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <NavBar role="admin" fullName="Admin" isAdmin={true} />
      <div className="max-w-3xl mx-auto px-8 py-10">
        <div className="flex items-center gap-3 mb-2">
          <a href="/admin/cpd" className="text-sm text-gray-500 hover:text-teal-600">← Back</a>
        </div>
        <h2 className="text-2xl font-bold text-gray-800 mb-1">{course.title}</h2>
        <p className="text-gray-500 text-sm mb-8">
          {modules.length} modules · {course.cpd_hours}h CPD ·{' '}
          {course.is_published ? '🟢 Published' : '⚪ Draft'}
        </p>

        {/* Module list */}
        <div className="space-y-3 mb-6">
          {modules.length === 0 ? (
            <div className="text-center py-10 text-gray-400 bg-white rounded-xl shadow-sm">
              No modules yet — add your first module below
            </div>
          ) : modules.map((mod: any, i: number) => (
            <div key={mod.id} className="bg-white rounded-xl p-4 shadow-sm">
              <div className="flex items-center gap-3">
                <span className="text-gray-400 text-sm w-5">{i + 1}</span>
                <span className="text-lg">
                  {mod.module_type === 'video' ? '🎥' :
                   mod.module_type === 'quiz' ? '❓' :
                   mod.module_type === 'reflection' ? '✏️' :
                   mod.module_type === 'download' ? '📄' : '📝'}
                </span>
                <div className="flex-1">
                  <p className="font-medium text-gray-700">{mod.title}</p>
                  <p className="text-xs text-gray-400">
                    {mod.module_type}
                    {mod.video_duration_minutes && ` · ${mod.video_duration_minutes} min`}
                    {mod.is_free_preview && ' · Free preview'}
                  </p>
                  {mod.video_url && (
                    <p className="text-xs text-blue-500 truncate max-w-xs mt-0.5">
                      {mod.video_url}
                    </p>
                  )}
                </div>
                <div className="flex gap-2">
                  <button onClick={() => startEdit(mod)}
                    className="text-xs border border-gray-200 px-2 py-1 rounded hover:bg-gray-50 transition">
                    Edit
                  </button>
                  <button onClick={() => deleteModule(mod.id)}
                    className="text-xs text-red-400 hover:text-red-600 transition">
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Add/edit module form */}
        {!showAddForm ? (
          <button onClick={() => setShowAddForm(true)}
            className="w-full border-2 border-dashed border-gray-200 rounded-xl py-4 text-sm text-gray-400 hover:border-teal-300 hover:text-teal-500 transition">
            + Add module
          </button>
        ) : (
          <div className="bg-white rounded-xl p-5 shadow-sm">
            <h3 className="font-medium text-gray-700 mb-4">
              {editingId ? 'Edit module' : 'Add module'}
            </h3>

            {/* Module type selector */}
            <div className="mb-4">
              <label className="block text-xs font-medium text-gray-500 mb-2">Module type</label>
              <div className="grid grid-cols-5 gap-2">
                {MODULE_TYPES.map(t => (
                  <button key={t.value} type="button"
                    onClick={() => update('module_type', t.value)}
                    className={`p-2 rounded-lg border text-center transition ${
                      form.module_type === t.value
                        ? 'bg-teal-50 border-teal-300'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}>
                    <div className="text-lg">{t.label.split(' ')[0]}</div>
                    <div className="text-xs text-gray-600 mt-0.5">
                      {t.label.split(' ').slice(1).join(' ')}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Title</label>
                <input value={form.title} onChange={e => update('title', e.target.value)}
                  placeholder="e.g. Introduction to trauma responses"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">
                  Description (optional)
                </label>
                <input value={form.description}
                  onChange={e => update('description', e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
              </div>

              {/* Video fields */}
              {form.module_type === 'video' && (
                <>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">
                      Video provider
                    </label>
                    <div className="flex gap-3">
                      {['youtube', 'vimeo'].map(p => (
                        <label key={p} className="flex items-center gap-2 cursor-pointer">
                          <input type="radio" checked={form.video_provider === p}
                            onChange={() => update('video_provider', p)}
                            className="text-teal-600" />
                          <span className="text-sm text-gray-600 capitalize">{p}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">
                      Video URL
                      {form.video_provider === 'youtube'
                        ? ' (YouTube unlisted or public URL)'
                        : ' (Vimeo private or unlisted URL)'}
                    </label>
                    <input value={form.video_url}
                      onChange={e => update('video_url', e.target.value)}
                      placeholder={form.video_provider === 'youtube'
                        ? 'https://www.youtube.com/watch?v=...'
                        : 'https://vimeo.com/...'}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-teal-500" />
                    <p className="text-xs text-amber-600 mt-1">
                      {form.video_provider === 'youtube'
                        ? '⚠ Use Unlisted videos — the URL will not be exposed to users but cannot be fully hidden in YouTube embeds.'
                        : '✓ Vimeo private videos with domain restriction provide better access control.'}
                    </p>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">
                      Duration (minutes)
                    </label>
                    <input type="number" value={form.video_duration_minutes}
                      onChange={e => update('video_duration_minutes', e.target.value)}
                      placeholder="e.g. 25"
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
                  </div>
                </>
              )}

              {/* Text/reflection content */}
              {(form.module_type === 'text' || form.module_type === 'reflection') && (
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">
                    {form.module_type === 'reflection' ? 'Reflection prompt' : 'Content'}
                  </label>
                  <textarea value={form.content}
                    onChange={e => update('content', e.target.value)}
                    rows={6}
                    placeholder={form.module_type === 'reflection'
                      ? 'e.g. Reflect on a recent client session where trauma responses were present. How did you respond?'
                      : 'Write your module content here...'}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
                </div>
              )}

              {/* Download URL */}
              {form.module_type === 'download' && (
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">
                    Download URL
                  </label>
                  <input value={form.download_url}
                    onChange={e => update('download_url', e.target.value)}
                    placeholder="https://..."
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-teal-500" />
                </div>
              )}

              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={form.is_free_preview}
                  onChange={e => update('is_free_preview', e.target.checked)}
                  className="w-4 h-4 text-teal-600 rounded" />
                <span className="text-sm text-gray-600">
                  Free preview — visible without enrollment
                </span>
              </label>
            </div>

            <div className="flex gap-3 mt-4">
              <button onClick={handleSaveModule} disabled={saving || !form.title}
                className="flex-1 bg-teal-600 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-teal-700 transition disabled:opacity-50">
                {saving ? 'Saving...' : editingId ? 'Save changes' : 'Add module'}
              </button>
              <button onClick={() => { setShowAddForm(false); setEditingId(null) }}
                className="flex-1 border border-gray-200 py-2.5 rounded-lg text-sm hover:bg-gray-50 transition">
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  )
}
