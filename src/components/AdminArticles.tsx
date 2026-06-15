'use client'
import { useState, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import RichTextEditor from '@/components/RichTextEditor'

export default function AdminArticles({
  articles: initialArticles,
}: {
  articles: any[]
}) {
  const [articles, setArticles] = useState(initialArticles)
  const [view, setView] = useState<'list' | 'editor'>('list')
  const [editing, setEditing] = useState<any>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [uploadingImage, setUploadingImage] = useState(false)
  const coverRef = useRef<HTMLInputElement>(null)

  const emptyForm = {
    title: '', slug: '', excerpt: '', content: '',
    cover_image_url: '', author_name: 'TherapyConnect',
    tags: '', is_published: false,
  }
  const [form, setForm] = useState(emptyForm)

  const openNew = () => {
    setEditing(null)
    setForm(emptyForm)
    setView('editor')
  }

  const openEdit = (article: any) => {
    setEditing(article)
    setForm({
      title: article.title || '',
      slug: article.slug || '',
      excerpt: article.excerpt || '',
      content: article.content || '',
      cover_image_url: article.cover_image_url || '',
      author_name: article.author_name || 'TherapyConnect',
      tags: (article.article_tags || []).map((t: any) => t.tag).join(', '),
      is_published: article.is_published,
    })
    setView('editor')
  }

  const generateSlug = (title: string) =>
    title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

  const uploadCover = async () => {
    const file = coverRef.current?.files?.[0]
    if (!file) return
    setUploadingImage(true)
    const supabase = createClient()
    const path = `covers/${Date.now()}.${file.name.split('.').pop()}`
    const { error } = await supabase.storage.from('articles').upload(path, file, { contentType: file.type })
    if (!error) {
      const { data: { publicUrl } } = supabase.storage.from('articles').getPublicUrl(path)
      setForm(f => ({ ...f, cover_image_url: publicUrl }))
    }
    setUploadingImage(false)
  }

  const save = async () => {
    if (!form.title.trim()) { setError('Title is required'); return }
    if (!form.content.trim()) { setError('Content is required'); return }
    setSaving(true)
    setError('')
    const supabase = createClient()
    const slug = form.slug || generateSlug(form.title)

    const payload = {
      title: form.title.trim(),
      slug,
      excerpt: form.excerpt.trim() || null,
      content: form.content,
      cover_image_url: form.cover_image_url || null,
      author_name: form.author_name || 'TherapyConnect',
      is_published: form.is_published,
      published_at: form.is_published ? new Date().toISOString() : null,
      updated_at: new Date().toISOString(),
    }

    if (editing) {
      const { data } = await supabase.from('articles').update(payload).eq('id', editing.id).select().single()
      // Update tags
      await supabase.from('article_tags').delete().eq('article_id', editing.id)
      const tags = form.tags.split(',').map(t => t.trim()).filter(Boolean)
      if (tags.length > 0) {
        await supabase.from('article_tags').insert(tags.map(tag => ({ article_id: editing.id, tag })))
      }
      if (data) setArticles(a => a.map(art => art.id === editing.id ? { ...data, article_tags: tags.map(t => ({ tag: t })) } : art))
    } else {
      const { data } = await supabase.from('articles').insert(payload).select().single()
      if (data) {
        const tags = form.tags.split(',').map(t => t.trim()).filter(Boolean)
        if (tags.length > 0) {
          await supabase.from('article_tags').insert(tags.map(tag => ({ article_id: data.id, tag })))
        }
        setArticles(a => [...a, { ...data, article_tags: tags.map(t => ({ tag: t })) }])
      }
    }

    setSaving(false)
    setView('list')
  }

  const deleteArticle = async (id: string) => {
    if (!confirm('Delete this article?')) return
    const supabase = createClient()
    await supabase.from('articles').delete().eq('id', id)
    setArticles(a => a.filter(art => art.id !== id))
  }

  const togglePublished = async (id: string, current: boolean) => {
    const supabase = createClient()
    await supabase.from('articles').update({
      is_published: !current,
      published_at: !current ? new Date().toISOString() : null,
    }).eq('id', id)
    setArticles(a => a.map(art => art.id === id ? { ...art, is_published: !current } : art))
  }

  if (view === 'editor') {
    return (
      <div className="max-w-3xl mx-auto px-8 py-10">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold text-gray-800">{editing ? 'Edit article' : 'New article'}</h2>
          <button type="button" onClick={() => setView('list')}
            className="text-sm text-gray-500 hover:text-gray-700">← Back</button>
        </div>

        <div className="space-y-5">
          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
            <input value={form.title}
              onChange={e => setForm(f => ({ ...f, title: e.target.value, slug: generateSlug(e.target.value) }))}
              placeholder="Article title"
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
          </div>

          {/* Slug */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">URL slug</label>
            <input value={form.slug} onChange={e => setForm(f => ({ ...f, slug: e.target.value }))}
              placeholder="auto-generated-from-title"
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 font-mono" />
          </div>

          {/* Author */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Author name</label>
            <input value={form.author_name} onChange={e => setForm(f => ({ ...f, author_name: e.target.value }))}
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
          </div>

          {/* Tags */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tags (comma separated)</label>
            <input value={form.tags} onChange={e => setForm(f => ({ ...f, tags: e.target.value }))}
              placeholder="anxiety, CBT, self-care"
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
          </div>

          {/* Excerpt */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Excerpt (shown in listing)</label>
            <textarea value={form.excerpt} onChange={e => setForm(f => ({ ...f, excerpt: e.target.value }))}
              rows={2} placeholder="Brief summary of the article..."
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
          </div>

          {/* Cover image */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Cover image</label>
            <div className="flex gap-2">
              <input value={form.cover_image_url} onChange={e => setForm(f => ({ ...f, cover_image_url: e.target.value }))}
                placeholder="Paste URL or upload below"
                className="flex-1 border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
            </div>
            <div className="flex items-center gap-2 mt-2">
              <input ref={coverRef} type="file" accept="image/*" onChange={uploadCover}
                className="text-xs text-gray-500" />
              {uploadingImage && <span className="text-xs text-teal-600">Uploading...</span>}
            </div>
            {form.cover_image_url && (
              <img src={form.cover_image_url} alt="" className="mt-2 h-24 rounded-lg object-cover" />
            )}
          </div>

          {/* Content */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Content</label>
            <RichTextEditor
              value={form.content}
              onChange={html => setForm(f => ({ ...f, content: html }))}
              placeholder="Write your article here..."
            />
            <p className="text-xs text-gray-400 mt-1">
              Use the toolbar to format text, change colors, add links, and embed images or YouTube videos directly.
            </p>
          </div>

          {/* Publish toggle */}
          <div className="flex items-center gap-2">
            <input type="checkbox" id="apub" checked={form.is_published}
              onChange={e => setForm(f => ({ ...f, is_published: e.target.checked }))}
              className="rounded text-teal-600" />
            <label htmlFor="apub" className="text-sm text-gray-700">Publish immediately</label>
          </div>

          {error && <p className="text-red-500 text-sm">{error}</p>}

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={save} disabled={saving}
              className="flex-1 bg-teal-600 text-white py-3 rounded-xl font-medium hover:bg-teal-700 transition disabled:opacity-50">
              {saving ? 'Saving...' : editing ? 'Save changes' : 'Publish article'}
            </button>
            <button type="button" onClick={() => setView('list')}
              className="px-6 py-3 border border-gray-200 rounded-xl text-sm hover:bg-gray-50 transition">
              Cancel
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto px-8 py-10">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Articles</h2>
          <p className="text-gray-500 text-sm mt-0.5">
            Manage articles for the{' '}
            <a href="/articles" target="_blank" className="text-teal-600 hover:underline">/articles</a> page.
          </p>
        </div>
        <button type="button" onClick={openNew}
          className="bg-teal-600 text-white px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-teal-700 transition">
          + New article
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        {articles.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <p className="mb-4">No articles yet</p>
            <button type="button" onClick={openNew}
              className="text-sm text-teal-600 hover:underline">Write your first article</button>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {articles.map(article => (
              <div key={article.id} className="flex items-start gap-4 px-5 py-4">
                {article.cover_image_url && (
                  <img src={article.cover_image_url} alt="" className="w-16 h-12 rounded-lg object-cover shrink-0" />
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-800 truncate">{article.title}</p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {article.published_at
                      ? new Date(article.published_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
                      : 'Not published'}
                    {article.article_tags?.length > 0 && ` · ${article.article_tags.map((t: any) => t.tag).join(', ')}`}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button type="button" onClick={() => togglePublished(article.id, article.is_published)}
                    className={`text-xs px-2 py-1 rounded-full font-medium ${
                      article.is_published ? 'bg-teal-100 text-teal-700' : 'bg-gray-100 text-gray-500'
                    }`}>
                    {article.is_published ? 'Published' : 'Draft'}
                  </button>
                  <button type="button" onClick={() => openEdit(article)}
                    className="text-xs text-teal-600 hover:text-teal-700">Edit</button>
                  <button type="button" onClick={() => deleteArticle(article.id)}
                    className="text-xs text-red-400 hover:text-red-600">Delete</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
