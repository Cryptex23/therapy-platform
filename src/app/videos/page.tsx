import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'

function getEmbedUrl(video: any): string {
  if (video.video_type === 'youtube') {
    const id = video.video_url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\s]+)/)?.[1]
    return id ? `https://www.youtube.com/embed/${id}` : video.video_url
  }
  if (video.video_type === 'vimeo') {
    const id = video.video_url.match(/vimeo\.com\/(\d+)/)?.[1]
    return id ? `https://player.vimeo.com/video/${id}` : video.video_url
  }
  return video.video_url
}

function getThumbnail(video: any): string | null {
  if (video.thumbnail_url) return video.thumbnail_url
  if (video.video_type === 'youtube') {
    const id = video.video_url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\s]+)/)?.[1]
    return id ? `https://img.youtube.com/vi/${id}/mqdefault.jpg` : null
  }
  return null
}

export default async function VideosPage() {
  const supabase = await createClient()

  const { data: categories } = await supabase
    .from('video_categories')
    .select('*')
    .order('sort_order', { ascending: true })

  const { data: videos } = await supabase
    .from('videos')
    .select('*')
    .eq('is_published', true)
    .order('sort_order', { ascending: true })

  const exerciseVideos = (videos || []).filter(v => {
    const cat = (categories || []).find(c => c.id === v.category_id)
    return cat?.type === 'exercise' || !v.category_id
  })

  const therapistVideos = (videos || []).filter(v => {
    const cat = (categories || []).find(c => c.id === v.category_id)
    return cat?.type === 'therapist'
  })

  const motivationVideos = (videos || []).filter(v => {
    const cat = (categories || []).find(c => c.id === v.category_id)
    return cat?.type === 'motivation'
  })

  const fmt = (s: number) => {
    if (!s) return ''
    const m = Math.floor(s / 60)
    const sec = Math.floor(s % 60)
    return `${m}:${sec.toString().padStart(2, '0')}`
  }

  const VideoCard = ({ video }: { video: any }) => {
    const thumb = getThumbnail(video)
    const embed = getEmbedUrl(video)
    return (
      <div className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition group">
        <div className="relative aspect-video bg-gray-900">
          {thumb ? (
            <img src={thumb} alt={video.title}
              className="w-full h-full object-cover group-hover:opacity-90 transition" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-600 text-4xl">
              🎬
            </div>
          )}
          <a href={`/videos/${video.id}`}
            className="absolute inset-0 flex items-center justify-center">
            <div className="w-14 h-14 bg-white bg-opacity-90 rounded-full flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
              <span className="text-teal-600 text-xl ml-1">▶</span>
            </div>
          </a>
          {video.duration_seconds && (
            <span className="absolute bottom-2 right-2 bg-black bg-opacity-70 text-white text-xs px-2 py-0.5 rounded">
              {fmt(video.duration_seconds)}
            </span>
          )}
        </div>
        <div className="p-4">
          <h3 className="font-semibold text-gray-800 mb-1 line-clamp-2 group-hover:text-teal-600 transition">
            {video.title}
          </h3>
          {video.description && (
            <p className="text-xs text-gray-500 line-clamp-2">{video.description}</p>
          )}
        </div>
      </div>
    )
  }

  const Section = ({ title, videos, desc }: { title: string, videos: any[], desc: string }) => {
    if (videos.length === 0) return null
    return (
      <div className="mb-16">
        <h2 className="text-2xl font-bold text-gray-800 mb-1">{title}</h2>
        <p className="text-gray-500 mb-6 text-sm">{desc}</p>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {videos.map(v => <VideoCard key={v.id} video={v} />)}
        </div>
      </div>
    )
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm px-8 py-4 flex justify-between items-center">
        <Link href="/" className="text-xl font-semibold text-teal-700">TherapyConnect</Link>
        <div className="flex gap-4">
          <Link href="/tools" className="text-sm text-gray-500 hover:text-teal-600">Test your wellbeing</Link>
          <Link href="/mindfulness" className="text-sm text-gray-500 hover:text-teal-600">🎵 Mindfulness</Link>
          <Link href="/articles" className="text-sm text-gray-500 hover:text-teal-600">Articles</Link>
          <Link href="/signup" className="text-sm bg-teal-600 text-white px-4 py-2 rounded-lg hover:bg-teal-700 transition">
            Get started
          </Link>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-8 py-12">
        <div className="text-center mb-12">
          <span className="inline-block bg-teal-100 text-teal-700 text-xs font-semibold px-4 py-1.5 rounded-full uppercase tracking-wide mb-4">
            Free — no account needed
          </span>
          <h1 className="text-4xl font-bold text-gray-800 mb-4">Videos for your wellbeing</h1>
          <p className="text-gray-500 max-w-xl mx-auto">
            Exercise guides, therapist talks, and motivational content — curated to support your mental and physical health.
          </p>
        </div>

        {(videos || []).length === 0 ? (
          <div className="text-center py-24 text-gray-400">
            <div className="text-5xl mb-4">🎬</div>
            <p>No videos yet — check back soon.</p>
          </div>
        ) : (
          <>
            <Section
              title="Exercise & movement"
              videos={exerciseVideos}
              desc="Physical activity supports mental health. Try these guided sessions."
            />
            <Section
              title="Therapist talks"
              videos={therapistVideos}
              desc="Insights and advice from qualified therapists and mental health professionals."
            />
            <Section
              title="Motivation & inspiration"
              videos={motivationVideos}
              desc="Stories and perspectives to help you keep going."
            />
          </>
        )}
      </div>
    </main>
  )
}
