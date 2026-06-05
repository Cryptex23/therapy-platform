'use client'
import { useState, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'

type Message = {
  id: string
  author_id: string
  content: string
  media_urls: string[]
  media_type: string | null
  created_at: string
  is_thread_message: boolean
}

function isImageUrl(url: string) {
  return /\.(jpg|jpeg|png|gif|webp)(\?.*)?$/i.test(url)
}

function isVideoUrl(url: string) {
  return /\.(mp4|webm|ogg)(\?.*)?$/i.test(url)
}

function isUrl(text: string) {
  try { new URL(text); return true } catch { return false }
}

function extractUrls(text: string): string[] {
  const urlRegex = /(https?:\/\/[^\s]+)/g
  return text.match(urlRegex) || []
}

function MessageBubble({ message, isOwn }: { message: Message, isOwn: boolean }) {
  const urls = extractUrls(message.content)

  return (
    <div className={`flex ${isOwn ? 'justify-end' : 'justify-start'} mb-4`}>
      <div className={`max-w-sm rounded-2xl px-4 py-3 ${
        isOwn
          ? 'bg-teal-600 text-white rounded-tr-none'
          : 'bg-white shadow-sm text-gray-800 rounded-tl-none'
      }`}>
        <p className="text-sm whitespace-pre-wrap break-words">{message.content}</p>

        {/* Render uploaded images */}
        {message.media_urls && message.media_urls.length > 0 && (
          <div className="mt-2 space-y-2">
            {message.media_urls.map((url, i) => (
              isImageUrl(url) ? (
                <img key={i} src={url} alt="shared image"
                  className="rounded-lg max-w-full cursor-pointer"
                  onClick={() => window.open(url, '_blank')} />
              ) : isVideoUrl(url) ? (
                <video key={i} src={url} controls className="rounded-lg max-w-full" />
              ) : (
                <a key={i} href={url} target="_blank" rel="noopener noreferrer"
                  className={`block text-xs underline ${isOwn ? 'text-teal-100' : 'text-teal-600'}`}>
                  {url}
                </a>
              )
            ))}
          </div>
        )}

        {/* Auto-detect URLs in text */}
        {urls.length > 0 && message.media_urls?.length === 0 && (
          <div className="mt-2 space-y-1">
            {urls.map((url, i) => (
              <a key={i} href={url} target="_blank" rel="noopener noreferrer"
                className={`block text-xs underline truncate ${isOwn ? 'text-teal-100' : 'text-teal-600'}`}>
                {url}
              </a>
            ))}
          </div>
        )}

        <p className={`text-xs mt-1 ${isOwn ? 'text-teal-100' : 'text-gray-400'}`}>
          {new Date(message.created_at).toLocaleTimeString('en-GB', {
            hour: '2-digit', minute: '2-digit'
          })}
          {' · '}
          {new Date(message.created_at).toLocaleDateString('en-GB', {
            day: 'numeric', month: 'short'
          })}
        </p>
      </div>
    </div>
  )
}

export default function SharedThread({
  currentUserId,
  clientId,
  therapistId,
  initialMessages,
}: {
  currentUserId: string
  clientId: string
  therapistId: string
  initialMessages: Message[]
}) {
  const [messages, setMessages] = useState(initialMessages)
  const [content, setContent] = useState('')
  const [uploading, setUploading] = useState(false)
  const [sending, setSending] = useState(false)
  const [mediaUrls, setMediaUrls] = useState<string[]>([])
  const [mediaType, setMediaType] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)

    const supabase = createClient()
    const ext = file.name.split('.').pop()
    const path = `${currentUserId}/${Date.now()}.${ext}`

    const { error } = await supabase.storage
      .from('note-media')
      .upload(path, file, { upsert: false })

    if (!error) {
      const { data } = supabase.storage.from('note-media').getPublicUrl(path)
      setMediaUrls([data.publicUrl])
      setMediaType(file.type.startsWith('image/') ? 'image' : 'video')
    }
    setUploading(false)
  }

  const handleSend = async () => {
    if (!content.trim() && mediaUrls.length === 0) return
    setSending(true)

    const supabase = createClient()
    const { data } = await supabase
      .from('notes')
      .insert({
        author_id: currentUserId,
        client_id: clientId,
        therapist_id: therapistId,
        type: 'client_to_therapist',
        content: content || ' ',
        media_urls: mediaUrls,
        media_type: mediaType,
        is_thread_message: true,
      })
      .select()
      .single()

    if (data) setMessages(m => [...m, data])
    setContent('')
    setMediaUrls([])
    setMediaType(null)
    setSending(false)
  }

  return (
    <div className="flex flex-col h-full">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-1 min-h-0 max-h-96">
        {messages.length === 0 ? (
          <div className="text-center py-12 text-gray-400 text-sm">
            No messages yet — start the conversation
          </div>
        ) : (
          messages.map(m => (
            <MessageBubble
              key={m.id}
              message={m}
              isOwn={m.author_id === currentUserId}
            />
          ))
        )}
      </div>

      {/* Media preview */}
      {mediaUrls.length > 0 && (
        <div className="px-4 py-2 bg-gray-50 border-t border-gray-100">
          {mediaUrls.map((url, i) => (
            isImageUrl(url) ? (
              <div key={i} className="relative inline-block">
                <img src={url} alt="preview" className="h-16 rounded-lg" />
                <button
                  onClick={() => setMediaUrls([])}
                  className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white rounded-full text-xs">
                  ×
                </button>
              </div>
            ) : (
              <div key={i} className="flex items-center gap-2 text-sm text-gray-600">
                <span>📎 {url.split('/').pop()}</span>
                <button onClick={() => setMediaUrls([])} className="text-red-500 text-xs">Remove</button>
              </div>
            )
          ))}
        </div>
      )}

      {/* Input area */}
      <div className="border-t border-gray-100 p-4 bg-white">
        <div className="flex gap-2 items-end">
          <div className="flex-1">
            <textarea
              value={content}
              onChange={e => setContent(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  handleSend()
                }
              }}
              placeholder="Type a message... (paste a URL to share a link)"
              rows={2}
              className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 resize-none"
            />
          </div>
          <div className="flex flex-col gap-2">
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="p-2.5 border border-gray-200 rounded-xl hover:bg-gray-50 transition text-gray-500 text-sm">
              {uploading ? '...' : '📎'}
            </button>
            <button
              onClick={handleSend}
              disabled={sending || (!content.trim() && mediaUrls.length === 0)}
              className="p-2.5 bg-teal-600 text-white rounded-xl hover:bg-teal-700 transition disabled:opacity-50 text-sm">
              →
            </button>
          </div>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*,video/*,.pdf"
          onChange={handleFileUpload}
          className="hidden"
        />
        <p className="text-xs text-gray-400 mt-1">
          Press Enter to send · Shift+Enter for new line · Attach images, videos or files
        </p>
      </div>
    </div>
  )
}