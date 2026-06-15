import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { notFound } from 'next/navigation'

// Simple markdown-like renderer for article content
function renderContent(content: string) {
  const lines = content.split('\n')
  const elements: React.ReactNode[] = []
  let i = 0

  while (i < lines.length) {
    const line = lines[i]

    // YouTube embed
    if (line.startsWith('[youtube:')) {
      const id = line.match(/\[youtube:([^\]]+)\]/)?.[1]
      if (id) {
        elements.push(
          <div key={i} className="my-8 aspect-video rounded-2xl overflow-hidden bg-black">
            <iframe
              src={`https://www.youtube.com/embed/${id}`}
              className="w-full h-full"
              allowFullScreen
              allow="autoplay; encrypted-media"
            />
          </div>
        )
      }
      i++; continue
    }

    // Image embed
    if (line.startsWith('[image:')) {
      const match = line.match(/\[image:([^\]]+)\]/)
      if (match) {
        elements.push(
          <div key={i} className="my-8">
            <img src={match[1]} alt="" className="w-full rounded-2xl object-cover max-h-96" />
          </div>
        )
      }
      i++; continue
    }

    // H1
    if (line.startsWith('# ')) {
      elements.push(<h1 key={i} className="text-3xl font-bold text-gray-900 mt-10 mb-4">{line.slice(2)}</h1>)
      i++; continue
    }

    // H2
    if (line.startsWith('## ')) {
      elements.push(<h2 key={i} className="text-2xl font-bold text-gray-900 mt-8 mb-3">{line.slice(3)}</h2>)
      i++; continue
    }

    // H3
    if (line.startsWith('### ')) {
      elements.push(<h3 key={i} className="text-xl font-semibold text-gray-900 mt-6 mb-2">{line.slice(4)}</h3>)
      i++; continue
    }

    // Blockquote
    if (line.startsWith('> ')) {
      elements.push(
        <blockquote key={i} className="border-l-4 border-teal-400 pl-5 my-6 text-gray-600 italic text-lg">
          {line.slice(2)}
        </blockquote>
      )
      i++; continue
    }

    // Empty line
    if (line.trim() === '') { i++; continue }

    // Regular paragraph
    elements.push(
      <p key={i} className="text-gray-700 leading-relaxed text-lg mb-4">
        {line}
      </p>
    )
    i++
  }

  return elements
}

export default async function ArticleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const supabase = await createClient()

  const { data: article } = await supabase
    .from('articles')
    .select('*, article_tags(tag)')
    .eq('slug', slug)
    .eq('is_published', true)
    .single()

  if (!article) notFound()

  const { data: related } = await supabase
    .from('articles')
    .select('id, title, slug, excerpt, published_at')
    .eq('is_published', true)
    .neq('id', article.id)
    .limit(3)

  return (
    <main className="min-h-screen bg-white">
      <nav className="px-8 py-5 flex justify-between items-center border-b border-gray-100">
        <Link href="/" className="text-xl font-semibold text-teal-700">TherapyConnect</Link>
        <Link href="/articles" className="text-sm text-gray-500 hover:text-teal-600">← All articles</Link>
      </nav>

      <article className="max-w-2xl mx-auto px-8 py-16">
        {/* Tags */}
        {article.article_tags?.length > 0 && (
          <div className="flex gap-2 mb-6 flex-wrap">
            {article.article_tags.map((t: any) => (
              <span key={t.tag} className="text-xs text-teal-600 font-semibold uppercase tracking-wide">
                {t.tag}
              </span>
            ))}
          </div>
        )}

        {/* Title */}
        <h1 className="text-4xl font-bold text-gray-900 mb-6 leading-tight">
          {article.title}
        </h1>

        {/* Meta */}
        <div className="flex items-center gap-3 text-sm text-gray-400 mb-8 pb-8 border-b border-gray-100">
          <span className="font-medium text-gray-600">{article.author_name}</span>
          {article.published_at && (
            <>
              <span>·</span>
              <span>{new Date(article.published_at).toLocaleDateString('en-GB', {
                day: 'numeric', month: 'long', year: 'numeric'
              })}</span>
            </>
          )}
        </div>

        {/* Cover image */}
        {article.cover_image_url && (
          <div className="mb-10 rounded-2xl overflow-hidden">
            <img src={article.cover_image_url} alt={article.title}
              className="w-full object-cover max-h-80" />
          </div>
        )}

        {/* Excerpt */}
        {article.excerpt && (
          <p className="text-xl text-gray-500 mb-8 leading-relaxed font-light">
            {article.excerpt}
          </p>
        )}

        {/* Content */}
        <div className="prose-lg">
          {renderContent(article.content)}
        </div>

        {/* CTA */}
        <div className="mt-16 bg-teal-50 rounded-2xl p-8 text-center">
          <h3 className="text-xl font-bold text-gray-800 mb-2">Ready to start your journey?</h3>
          <p className="text-gray-500 mb-5 text-sm">Connect with a licensed therapist today.</p>
          <Link href="/signup"
            className="inline-block bg-teal-600 text-white px-8 py-3 rounded-xl font-medium hover:bg-teal-700 transition">
            Find a therapist
          </Link>
        </div>
      </article>

      {/* Related articles */}
      {(related || []).length > 0 && (
        <div className="max-w-2xl mx-auto px-8 pb-16">
          <h2 className="text-lg font-bold text-gray-800 mb-6">More articles</h2>
          <div className="space-y-6">
            {(related || []).map((r: any) => (
              <Link key={r.id} href={`/articles/${r.slug}`}
                className="group block border-b border-gray-100 pb-6 last:border-0">
                <h3 className="font-semibold text-gray-800 group-hover:text-teal-600 transition mb-1">
                  {r.title}
                </h3>
                {r.excerpt && <p className="text-sm text-gray-500 line-clamp-2">{r.excerpt}</p>}
              </Link>
            ))}
          </div>
        </div>
      )}
    </main>
  )
}
