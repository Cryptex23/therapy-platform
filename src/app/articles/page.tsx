import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { notFound } from 'next/navigation'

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

        {/* Rich content */}
        <div
          className="article-content text-gray-700 leading-relaxed text-lg"
          dangerouslySetInnerHTML={{ __html: article.content }}
        />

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

      <style>{`
        .article-content h2 { font-size: 1.875rem; font-weight: 700; margin: 2rem 0 1rem; color: #111827; }
        .article-content h3 { font-size: 1.5rem; font-weight: 600; margin: 1.75rem 0 0.75rem; color: #111827; }
        .article-content p { margin-bottom: 1.25rem; }
        .article-content blockquote {
          border-left: 4px solid #2dd4bf;
          padding-left: 1.5rem;
          margin: 2rem 0;
          color: #6b7280;
          font-style: italic;
          font-size: 1.25rem;
        }
        .article-content ul, .article-content ol { margin: 1.25rem 0; padding-left: 1.75rem; }
        .article-content li { margin-bottom: 0.5rem; }
        .article-content a { color: #0d9488; text-decoration: underline; }
        .article-content img { max-width: 100%; border-radius: 12px; margin: 2rem 0; }
        .article-content iframe { border-radius: 12px; }
      `}</style>
    </main>
  )
}
