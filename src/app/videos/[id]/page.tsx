import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { notFound } from 'next/navigation'

function getEmbedUrl(video: any): string {
  if (video.video_type === 'youtube') {
    const id = video.video_url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\s]+)/)?.[1]
    return id ? `https://www.youtube.com/embed/${id}?autoplay=1` : video.video_url
  }
  if (video.video_type === 'vimeo') {
    const id = video.video_url.match(/vimeo\.com\/(\d+)/)?.[1]
    return id ? `https://player.vimeo.com/video/${id}?autoplay=1` : video.video_url
  }
  return video.video_url
}

export default async function VideoWatchPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()

  const { data: video } = await supabase
    .from('videos')
    .select('*')
    .eq('id', id)
    .eq('is_published', true)
    .single()

  if (!video) notFound()

  const { data: related } = await supabase
    .from('videos')
    .select('*')
    .eq('is_published', true)
    .eq('category_id', video.category_id)
    .neq('id', id)
    .limit(4)

  const embedUrl = getEmbedUrl(video)

  return (
    <main className="min-h-screen bg-gray-950">
      <nav className="bg-gray-900 px-8 py-4 flex justify-between items-center border-b border-gray-800">
        <Link href="/" className="text-lg font-semibold text-teal-400">TherapyConnect</Link>
        <Link href="/videos" className="text-sm text-gray-400 hover:text-teal-400 transition">
          ← All videos
        </Link>
      </nav>

      <div className="max-w-6xl mx-auto px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main video */}
          <div className="lg:col-span-2">
            <div className="aspect-video bg-black rounded-2xl overflow-hidden mb-6">
              {video.video_type === 'upload' ? (
                <video
                  src={video.video_url}
                  controls
                  autoPlay
                  className="w-full h-full"
                />
              ) : (
                <iframe
                  src={embedUrl}
                  className="w-full h-full"
                  allowFullScreen
                  allow="autoplay; encrypted-media"
                />
              )}
            </div>
            <h1 className="text-2xl font-bold text-white mb-3">{video.title}</h1>
            {video.description && (
              <p className="text-gray-400 text-sm leading-relaxed">{video.description}</p>
            )}
          </div>

          {/* Related videos */}
          {(related || []).length > 0 && (
            <div>
              <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wide mb-4">
                Related videos
              </h2>
              <div className="space-y-4">
                {(related || []).map((v: any) => {
                  const thumb = v.thumbnail_url ||
                    (v.video_type === 'youtube'
                      ? `https://img.youtube.com/vi/${v.video_url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\s]+)/)?.[1]}/mqdefault.jpg`
                      : null)
                  return (
                    <Link key={v.id} href={`/videos/${v.id}`}
                      className="flex gap-3 group">
                      <div className="w-32 aspect-video bg-gray-800 rounded-lg overflow-hidden shrink-0">
                        {thumb ? (
                          <img src={thumb} alt={v.title} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-gray-600">🎬</div>
                        )}
                      </div>
                      <p className="text-sm text-gray-300 group-hover:text-teal-400 transition line-clamp-3">
                        {v.title}
                      </p>
                    </Link>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  )
}
