'use client'
import { useRef, useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'

const COLORS = [
  { label: 'Default', value: '' },
  { label: 'Teal', value: '#0d9488' },
  { label: 'Red', value: '#dc2626' },
  { label: 'Amber', value: '#d97706' },
  { label: 'Blue', value: '#2563eb' },
  { label: 'Purple', value: '#7c3aed' },
  { label: 'Gray', value: '#6b7280' },
]

export default function RichTextEditor({
  value,
  onChange,
  placeholder,
}: {
  value: string
  onChange: (html: string) => void
  placeholder?: string
}) {
  const editorRef = useRef<HTMLDivElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [showColorPicker, setShowColorPicker] = useState(false)

  // Set initial content once
  useEffect(() => {
    if (editorRef.current && value && editorRef.current.innerHTML === '') {
      editorRef.current.innerHTML = value
    }
  }, [])

  const handleInput = () => {
    if (editorRef.current) onChange(editorRef.current.innerHTML)
  }

  const exec = (command: string, arg?: string) => {
    editorRef.current?.focus()
    document.execCommand(command, false, arg)
    handleInput()
  }

  const setColor = (color: string) => {
    editorRef.current?.focus()
    if (color) {
      document.execCommand('foreColor', false, color)
    } else {
      document.execCommand('removeFormat', false)
    }
    handleInput()
    setShowColorPicker(false)
  }

  const insertLink = () => {
    const url = window.prompt('Enter URL:')
    if (!url) return
    editorRef.current?.focus()
    document.execCommand('createLink', false, url)
    handleInput()
  }

  const insertYouTube = () => {
    const url = window.prompt('Paste YouTube URL:')
    if (!url) return
    const id = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\s]+)/)?.[1]
    if (!id) { alert('Could not parse YouTube URL'); return }
    const iframe = `<div class="my-4 aspect-video"><iframe width="100%" height="100%" src="https://www.youtube.com/embed/${id}" frameborder="0" allowfullscreen style="border-radius: 12px; aspect-ratio: 16/9; width: 100%;"></iframe></div><p><br></p>`
    editorRef.current?.focus()
    document.execCommand('insertHTML', false, iframe)
    handleInput()
  }

  const insertImage = async () => {
    const file = fileRef.current?.files?.[0]
    if (!file) return
    setUploading(true)
    const supabase = createClient()
    const path = `inline/${Date.now()}.${file.name.split('.').pop()}`
    const { error } = await supabase.storage.from('articles').upload(path, file, { contentType: file.type })
    if (!error) {
      const { data: { publicUrl } } = supabase.storage.from('articles').getPublicUrl(path)
      const img = `<img src="${publicUrl}" style="width:100%; border-radius:12px; margin: 16px 0;" /><p><br></p>`
      editorRef.current?.focus()
      document.execCommand('insertHTML', false, img)
      handleInput()
    } else {
      alert(`Upload failed: ${error.message}`)
    }
    setUploading(false)
    if (fileRef.current) fileRef.current.value = ''
  }

  const ToolButton = ({ onClick, active, children, title }: any) => (
    <button
      type="button"
      onMouseDown={e => e.preventDefault()}
      onClick={onClick}
      title={title}
      className={`px-2.5 py-1.5 rounded-md text-sm font-medium transition hover:bg-gray-100 ${
        active ? 'bg-teal-100 text-teal-700' : 'text-gray-600'
      }`}>
      {children}
    </button>
  )

  return (
    <div className="border border-gray-200 rounded-lg overflow-hidden">
      {/* Toolbar */}
      <div className="flex items-center gap-1 px-2 py-2 border-b border-gray-100 bg-gray-50 flex-wrap relative">
        <ToolButton onClick={() => exec('bold')} title="Bold">
          <strong>B</strong>
        </ToolButton>
        <ToolButton onClick={() => exec('italic')} title="Italic">
          <em>I</em>
        </ToolButton>
        <ToolButton onClick={() => exec('underline')} title="Underline">
          <span style={{ textDecoration: 'underline' }}>U</span>
        </ToolButton>

        <div className="w-px h-5 bg-gray-200 mx-1" />

        <ToolButton onClick={() => exec('formatBlock', '<h2>')} title="Heading 2">
          H2
        </ToolButton>
        <ToolButton onClick={() => exec('formatBlock', '<h3>')} title="Heading 3">
          H3
        </ToolButton>
        <ToolButton onClick={() => exec('formatBlock', '<blockquote>')} title="Quote">
          "
        </ToolButton>
        <ToolButton onClick={() => exec('formatBlock', '<p>')} title="Paragraph">
          ¶
        </ToolButton>

        <div className="w-px h-5 bg-gray-200 mx-1" />

        <ToolButton onClick={() => exec('insertUnorderedList')} title="Bullet list">
          • —
        </ToolButton>
        <ToolButton onClick={() => exec('insertOrderedList')} title="Numbered list">
          1.
        </ToolButton>

        <div className="w-px h-5 bg-gray-200 mx-1" />

        {/* Color picker */}
        <div className="relative">
          <ToolButton onClick={() => setShowColorPicker(s => !s)} title="Text color">
            <span style={{ color: '#0d9488' }}>A</span>
          </ToolButton>
          {showColorPicker && (
            <div className="absolute top-full left-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg p-2 z-10 flex gap-1">
              {COLORS.map(c => (
                <button
                  key={c.label}
                  type="button"
                  onMouseDown={e => e.preventDefault()}
                  onClick={() => setColor(c.value)}
                  title={c.label}
                  className="w-6 h-6 rounded-full border border-gray-200 hover:scale-110 transition"
                  style={{ backgroundColor: c.value || '#000000' }}
                />
              ))}
            </div>
          )}
        </div>

        <ToolButton onClick={insertLink} title="Insert link">
          🔗
        </ToolButton>

        <div className="w-px h-5 bg-gray-200 mx-1" />

        <ToolButton onClick={insertYouTube} title="Embed YouTube video">
          ▶ Video
        </ToolButton>

        <label className="px-2.5 py-1.5 rounded-md text-sm font-medium text-gray-600 hover:bg-gray-100 cursor-pointer transition">
          {uploading ? 'Uploading...' : '🖼 Image'}
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            onChange={insertImage}
            className="hidden"
            disabled={uploading}
          />
        </label>
      </div>

      {/* Editor */}
      <div
        ref={editorRef}
        contentEditable
        onInput={handleInput}
        data-placeholder={placeholder}
        className="prose-editor px-4 py-4 min-h-[400px] text-gray-700 leading-relaxed focus:outline-none"
        style={{ fontSize: '16px' }}
        suppressContentEditableWarning
      />

      <style jsx global>{`
        .prose-editor h2 { font-size: 1.5rem; font-weight: 700; margin: 1.5rem 0 0.75rem; color: #1f2937; }
        .prose-editor h3 { font-size: 1.25rem; font-weight: 600; margin: 1.25rem 0 0.5rem; color: #1f2937; }
        .prose-editor p { margin-bottom: 1rem; }
        .prose-editor blockquote {
          border-left: 4px solid #2dd4bf;
          padding-left: 1.25rem;
          margin: 1.5rem 0;
          color: #6b7280;
          font-style: italic;
          font-size: 1.125rem;
        }
        .prose-editor ul, .prose-editor ol { margin: 1rem 0; padding-left: 1.5rem; }
        .prose-editor li { margin-bottom: 0.25rem; }
        .prose-editor a { color: #0d9488; text-decoration: underline; }
        .prose-editor img { max-width: 100%; border-radius: 12px; }
        .prose-editor:empty:before {
          content: attr(data-placeholder);
          color: #9ca3af;
        }
      `}</style>
    </div>
  )
}
