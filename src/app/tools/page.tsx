import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'

export default async function ToolsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: tools } = await supabase
    .from('assessment_tools')
    .select('*')
    .order('category')

  const { data: profile } = user ? await supabase
    .from('profiles').select('role').eq('id', user.id).single() : { data: null }

  // Get therapist-enabled tools for this client
  let therapistEnabledSlugs: string[] = []
  if (user && profile?.role === 'client') {
    const { data: enabled } = await supabase
      .from('client_tool_access')
      .select('tool_slug')
      .eq('client_id', user.id)
      .eq('is_enabled', true)
    therapistEnabledSlugs = (enabled || []).map((e: any) => e.tool_slug)
  }

  // Get platform-level tools_enabled setting
  const { data: setting } = await supabase
    .from('platform_settings')
    .select('value')
    .eq('key', 'tools_enabled')
    .single()
  const toolsEnabledMap: Record<string, boolean> = setting?.value || {}

  // Filter out admin-disabled tools
  const allTools = (tools || []).filter((t: any) => toolsEnabledMap[t.slug] !== false)

  // Split by access level
  const publicTools = allTools.filter((t: any) => t.access_level === 'public' || t.is_public)
  const memberTools = allTools.filter((t: any) =>
    (t.access_level === 'account' || (!t.is_public && t.access_level !== 'therapist_enabled'))
  )
  const therapistTools = allTools.filter((t: any) =>
    t.access_level === 'therapist_enabled' && therapistEnabledSlugs.includes(t.slug)
  )

  const categoryLabels: Record<string, string> = {
    personality: '🧠 Personality & self-discovery',
    clinical: '🏥 Clinical assessments',
    wellbeing: '💚 Wellbeing & self-esteem',
    exercise: '✨ Therapeutic exercises',
    iq: '💡 Cognitive assessments',
  }

  const categoryOrder = ['personality', 'clinical', 'wellbeing', 'exercise', 'iq']

  const grouped = (list: any[]) => categoryOrder.reduce((acc: any, cat) => {
    const items = list.filter(t => t.category === cat)
    if (items.length > 0) acc[cat] = items
    return acc
  }, {})

  return (
    <main className="min-h-screen bg-gradient-to-br from-teal-50 to-blue-50">
      <nav className="bg-white shadow-sm px-8 py-4 flex justify-between items-center">
        <Link href="/" className="text-xl font-semibold text-teal-700">TherapyConnect</Link>
        <div className="flex gap-4">
          {user ? (
            <Link href="/dashboard" className="px-4 py-2 bg-teal-600 text-white rounded-lg text-sm hover:bg-teal-700 transition">
              My dashboard
            </Link>
          ) : (
            <>
              <Link href="/login" className="px-4 py-2 text-gray-600 hover:text-teal-700 transition text-sm">Log in</Link>
              <Link href="/pay-forward" className="text-sm text-gray-600 hover:text-teal-600 transition">
                Pay Forward
              </Link>
              <Link href="/signup" className="px-4 py-2 bg-teal-600 text-white rounded-lg text-sm hover:bg-teal-700 transition">
                Sign up free
              </Link>
            </>
          )}
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-8 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-800 mb-4">
            Mental health tools & assessments
          </h1>
          <p className="text-xl text-gray-500 max-w-2xl mx-auto">
            Evidence-based tools used by therapists and psychologists worldwide.
            Some are free for everyone — others are available to members.
          </p>
        </div>

        {/* Free tools */}
        <div className="mb-12">
          <div className="flex items-center gap-3 mb-6">
            <h2 className="text-xl font-bold text-gray-800">Free — no account needed</h2>
            <span className="bg-green-100 text-green-700 text-xs px-3 py-1 rounded-full font-medium">
              Try now
            </span>
          </div>
          {Object.entries(grouped(publicTools)).map(([cat, items]: any) => (
            <div key={cat} className="mb-8">
              <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide mb-3">
                {categoryLabels[cat]}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {items.map((tool: any) => (
                  <ToolCard key={tool.id} tool={tool} isLoggedIn={!!user} canAccess={true} />
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Therapist-enabled tools — only shown to logged-in clients with enabled tools */}
        {therapistTools.length > 0 && (
          <div className="mb-12">
            <div className="flex items-center gap-3 mb-6">
              <h2 className="text-xl font-bold text-gray-800">Recommended by your therapist</h2>
              <span className="bg-teal-100 text-teal-700 text-xs px-3 py-1 rounded-full font-medium">
                Personalised
              </span>
            </div>
            {Object.entries(grouped(therapistTools)).map(([cat, items]: any) => (
              <div key={cat} className="mb-8">
                <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide mb-3">
                  {categoryLabels[cat]}
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {items.map((tool: any) => (
                    <ToolCard key={tool.id} tool={tool} isLoggedIn={!!user} canAccess={true} badge="Therapist pick" />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Member tools */}
        <div>
          <div className="flex items-center gap-3 mb-6">
            <h2 className="text-xl font-bold text-gray-800">Members only</h2>
            <span className="bg-teal-100 text-teal-700 text-xs px-3 py-1 rounded-full font-medium">
              Free to join
            </span>
          </div>
          {!user && (
            <div className="bg-white border border-gray-200 rounded-xl p-6 mb-6 flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-800">Create a free account to access all tools</p>
                <p className="text-sm text-gray-500 mt-1">
                  Track your results over time, share with your therapist, and get personalised insights
                </p>
              </div>
              <Link href="/signup"
                className="shrink-0 ml-4 bg-teal-600 text-white px-6 py-2.5 rounded-lg font-medium hover:bg-teal-700 transition text-sm">
                Sign up free
              </Link>
            </div>
          )}
          {Object.entries(grouped(memberTools)).map(([cat, items]: any) => (
            <div key={cat} className="mb-8">
              <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide mb-3">
                {categoryLabels[cat]}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {items.map((tool: any) => (
                  <ToolCard key={tool.id} tool={tool} isLoggedIn={!!user} canAccess={!!user} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  )
}

function ToolCard({
  tool,
  isLoggedIn,
  canAccess,
  badge,
}: {
  tool: any
  isLoggedIn: boolean
  canAccess: boolean
  badge?: string
}) {
  const categoryColors: Record<string, string> = {
    clinical: 'bg-blue-50 text-blue-700',
    personality: 'bg-purple-50 text-purple-700',
    wellbeing: 'bg-green-50 text-green-700',
    exercise: 'bg-amber-50 text-amber-700',
    iq: 'bg-indigo-50 text-indigo-700',
  }

  return (
    <div className={`bg-white rounded-xl p-5 shadow-sm border border-transparent hover:border-teal-200 transition ${!canAccess ? 'opacity-75' : ''}`}>
      <div className="flex justify-between items-start mb-3">
        <span className={`text-xs px-2 py-1 rounded-full font-medium ${categoryColors[tool.category]}`}>
          {tool.category}
        </span>
        {badge ? (
          <span className="text-xs text-teal-600 font-medium">{badge}</span>
        ) : tool.access_level === 'public' || tool.is_public ? (
          <span className="text-xs text-green-600 font-medium">Free</span>
        ) : (
          <span className="text-xs text-gray-400">Members</span>
        )}
      </div>
      <h3 className="font-semibold text-gray-800 mb-2">{tool.name}</h3>
      <p className="text-xs text-gray-500 mb-4 line-clamp-2">{tool.description}</p>
      <div className="flex items-center justify-between">
        {tool.estimated_minutes && (
          <span className="text-xs text-gray-400">~{tool.estimated_minutes} mins</span>
        )}
        {canAccess ? (
          <Link href={`/tools/${tool.slug}`}
            className="text-sm bg-teal-600 text-white px-4 py-1.5 rounded-lg hover:bg-teal-700 transition font-medium">
            Start →
          </Link>
        ) : (
          <Link href="/signup"
            className="text-sm border border-teal-200 text-teal-600 px-4 py-1.5 rounded-lg hover:bg-teal-50 transition font-medium">
            Sign up to access
          </Link>
        )}
      </div>
    </div>
  )
}
