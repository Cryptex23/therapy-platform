'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import NavBar from '@/components/NavBar'

function getVideoEmbedUrl(url: string, provider: string): string {
  if (provider === 'youtube') {
    const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\n?#]+)/)
    if (match) return `https://www.youtube.com/embed/${match[1]}?rel=0&modestbranding=1`
  }
  if (provider === 'vimeo') {
    const match = url.match(/vimeo\.com\/(\d+)/)
    if (match) return `https://player.vimeo.com/video/${match[1]}?dnt=1`
  }
  return url
}

export default function CPDCoursePage({
  course,
  modules,
  profile,
  enrollment,
  moduleProgress,
  user,
}: any) {
  const router = useRouter()
  const [activeModuleId, setActiveModuleId] = useState<string | null>(
    enrollment ? modules[0]?.id : null
  )
  const [enrolling, setEnrolling] = useState(false)
  const [progress, setProgress] = useState<Record<string, string>>(
    Object.fromEntries((moduleProgress || []).map((p: any) => [p.module_id, p.status]))
  )
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({})
  const [quizResults, setQuizResults] = useState<Record<string, boolean>>({})
  const [reflectionText, setReflectionText] = useState('')
  const [savingReflection, setSavingReflection] = useState(false)

  const activeModule = modules.find((m: any) => m.id === activeModuleId)
  const completedCount = Object.values(progress).filter(s => s === 'completed').length
  const totalModules = modules.length
  const progressPct = totalModules > 0 ? Math.round((completedCount / totalModules) * 100) : 0
  const isEnrolled = !!enrollment

  const handleEnroll = async () => {
    if (!user) { router.push(`/signup?redirect=/cpd/${course.id}`); return }
    if (course.is_free || course.price_gbp === 0) {
      setEnrolling(true)
      const supabase = createClient()
      await supabase.from('cpd_enrollments').insert({
        course_id: course.id,
        therapist_id: user.id,
        status: 'active',
        amount_paid: 0,
      })
      await supabase.from('cpd_courses').update({
        total_enrolled: (course.total_enrolled || 0) + 1,
      }).eq('id', course.id)
      setEnrolling(false)
      router.refresh()
    } else {
      router.push(`/cpd/${course.id}/checkout`)
    }
  }

  const markModuleComplete = async (moduleId: string) => {
    if (!enrollment) return
    const supabase = createClient()
    const existing = moduleProgress?.find((p: any) => p.module_id === moduleId)
    if (existing) {
      await supabase.from('cpd_module_progress').update({
        status: 'completed',
        completed_at: new Date().toISOString(),
      }).eq('id', existing.id)
    } else {
      await supabase.from('cpd_module_progress').insert({
        enrollment_id: enrollment.id,
        module_id: moduleId,
        therapist_id: user.id,
        status: 'completed',
        completed_at: new Date().toISOString(),
      })
    }
    const newProgress = { ...progress, [moduleId]: 'completed' }
    setProgress(newProgress)
    const newPct = Math.round(
      (Object.values(newProgress).filter(s => s === 'completed').length / totalModules) * 100
    )
    await supabase.from('cpd_enrollments').update({
      progress_percentage: newPct,
      status: newPct === 100 ? 'completed' : 'active',
      completed_at: newPct === 100 ? new Date().toISOString() : null,
    }).eq('id', enrollment.id)

    // Move to next module
    const currentIndex = modules.findIndex((m: any) => m.id === moduleId)
    if (currentIndex < modules.length - 1) {
      setActiveModuleId(modules[currentIndex + 1].id)
    }
  }

  const saveReflection = async (moduleId: string) => {
    if (!enrollment || !reflectionText.trim()) return
    setSavingReflection(true)
    const supabase = createClient()
    const existing = moduleProgress?.find((p: any) => p.module_id === moduleId)
    if (existing) {
      await supabase.from('cpd_module_progress').update({
        reflection_text: reflectionText,
        status: 'completed',
        completed_at: new Date().toISOString(),
      }).eq('id', existing.id)
    } else {
      await supabase.from('cpd_module_progress').insert({
        enrollment_id: enrollment.id,
        module_id: moduleId,
        therapist_id: user.id,
        reflection_text: reflectionText,
        status: 'completed',
        completed_at: new Date().toISOString(),
      })
    }
    setProgress(p => ({ ...p, [moduleId]: 'completed' }))
    setSavingReflection(false)
    setReflectionText('')
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <NavBar
        role={profile?.role || 'therapist'}
        fullName={profile?.full_name || ''}
        avatarUrl={profile?.avatar_url}
      />

      <div className="max-w-6xl mx-auto px-8 py-8">
        <Link href="/cpd" className="text-sm text-gray-500 hover:text-teal-600 mb-6 block">
          ← Back to CPD courses
        </Link>

        {!isEnrolled ? (
          /* Course landing page — not enrolled */
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              {course.thumbnail_url && (
                <img src={course.thumbnail_url} alt={course.title}
                  className="w-full rounded-xl mb-6 shadow-sm" />
              )}
              <h1 className="text-2xl font-bold text-gray-800 mb-3">{course.title}</h1>
              <div className="flex flex-wrap gap-3 mb-4">
                <span className="text-sm text-gray-500">📅 {course.cpd_hours}h CPD</span>
                <span className="text-sm text-gray-500">📚 {modules.length} modules</span>
                {course.accredited_by && (
                  <span className="text-sm text-teal-600">✓ {course.accredited_by}</span>
                )}
                <span className="text-sm text-gray-500">👥 {course.total_enrolled} enrolled</span>
              </div>
              <p className="text-gray-600 mb-6">{course.description}</p>

              {course.what_you_learn?.length > 0 && (
                <div className="bg-white rounded-xl p-5 shadow-sm mb-5">
                  <h2 className="font-semibold text-gray-800 mb-3">What you'll learn</h2>
                  <div className="grid grid-cols-2 gap-2">
                    {course.what_you_learn.map((item: string, i: number) => (
                      <div key={i} className="flex items-start gap-2 text-sm text-gray-600">
                        <span className="text-teal-500 mt-0.5">✓</span>
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Module list preview */}
              <div className="bg-white rounded-xl p-5 shadow-sm">
                <h2 className="font-semibold text-gray-800 mb-3">Course content</h2>
                <div className="space-y-2">
                  {modules.map((m: any, i: number) => (
                    <div key={m.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50">
                      <span className="text-gray-400 text-xs w-5">{i + 1}</span>
                      <span className="text-lg">
                        {m.module_type === 'video' ? '🎥' :
                         m.module_type === 'quiz' ? '❓' :
                         m.module_type === 'reflection' ? '✏️' :
                         m.module_type === 'download' ? '📄' : '📝'}
                      </span>
                      <span className="text-sm text-gray-700 flex-1">{m.title}</span>
                      {m.video_duration_minutes && (
                        <span className="text-xs text-gray-400">{m.video_duration_minutes} min</span>
                      )}
                      {m.is_free_preview && (
                        <span className="text-xs text-green-600 font-medium">Preview</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Enroll card */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-xl p-5 shadow-sm sticky top-6">
                <div className="text-3xl font-bold text-gray-800 mb-1">
                  {course.is_free ? (
                    <span className="text-green-600">Free</span>
                  ) : (
                    `£${course.price_gbp}`
                  )}
                </div>
                {!course.is_free && (
                  <p className="text-xs text-gray-400 mb-4">One-time payment · Lifetime access</p>
                )}
                <button onClick={handleEnroll} disabled={enrolling}
                  className="w-full bg-teal-600 text-white py-3 rounded-lg font-medium hover:bg-teal-700 transition disabled:opacity-50 mb-3">
                  {enrolling ? 'Enrolling...' : course.is_free ? 'Enroll free' : 'Enroll now'}
                </button>
                <div className="space-y-2 text-xs text-gray-500 mt-4">
                  <p>✓ {course.cpd_hours} CPD hours on completion</p>
                  <p>✓ {modules.length} modules</p>
                  {course.certificate_enabled && <p>✓ Certificate of completion</p>}
                  <p>✓ Lifetime access</p>
                  {course.accredited_by && <p>✓ Accredited by {course.accredited_by}</p>}
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Course player — enrolled */
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Module sidebar */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-xl shadow-sm overflow-hidden sticky top-6">
                <div className="p-4 border-b border-gray-100">
                  <h2 className="font-semibold text-gray-800 text-sm mb-2 line-clamp-2">
                    {course.title}
                  </h2>
                  <div className="flex justify-between text-xs text-gray-500 mb-1">
                    <span>{progressPct}% complete</span>
                    <span>{completedCount}/{totalModules}</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2">
                    <div className="bg-teal-500 h-2 rounded-full transition-all"
                      style={{ width: `${progressPct}%` }} />
                  </div>
                </div>
                <div className="divide-y divide-gray-50 max-h-96 overflow-y-auto">
                  {modules.map((m: any, i: number) => {
                    const isDone = progress[m.id] === 'completed'
                    const isActive = m.id === activeModuleId
                    return (
                      <button key={m.id} onClick={() => setActiveModuleId(m.id)}
                        className={`w-full text-left p-3 flex items-center gap-2 transition hover:bg-gray-50 ${
                          isActive ? 'bg-teal-50' : ''
                        }`}>
                        <span className={`w-5 h-5 rounded-full flex items-center justify-center text-xs flex-shrink-0 ${
                          isDone ? 'bg-teal-500 text-white' : isActive ? 'bg-teal-100 text-teal-600' : 'bg-gray-100 text-gray-400'
                        }`}>
                          {isDone ? '✓' : i + 1}
                        </span>
                        <span className={`text-xs ${isActive ? 'text-teal-700 font-medium' : 'text-gray-600'} line-clamp-2`}>
                          {m.title}
                        </span>
                      </button>
                    )
                  })}
                </div>
                {progressPct === 100 && course.certificate_enabled && (
                  <div className="p-3 border-t border-gray-100">
                    <Link href={`/cpd/${course.id}/certificate`}
                      className="w-full block text-center bg-amber-500 text-white py-2 rounded-lg text-sm font-medium hover:bg-amber-600 transition">
                      🏆 Download certificate
                    </Link>
                  </div>
                )}
              </div>
            </div>

            {/* Module content */}
            <div className="lg:col-span-3">
              {activeModule ? (
                <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                  {/* Video module */}
                  {activeModule.module_type === 'video' && activeModule.video_url && (
                    <div className="aspect-video bg-black">
                      <iframe
                        src={getVideoEmbedUrl(activeModule.video_url, activeModule.video_provider)}
                        className="w-full h-full"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        title={activeModule.title}
                      />
                    </div>
                  )}

                  <div className="p-6">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h2 className="text-xl font-bold text-gray-800">{activeModule.title}</h2>
                        {activeModule.description && (
                          <p className="text-gray-500 text-sm mt-1">{activeModule.description}</p>
                        )}
                      </div>
                      {progress[activeModule.id] === 'completed' && (
                        <span className="bg-teal-100 text-teal-700 text-xs px-3 py-1 rounded-full font-medium">
                          ✓ Completed
                        </span>
                      )}
                    </div>

                    {/* Text content */}
                    {activeModule.module_type === 'text' && activeModule.content && (
                      <div className="prose prose-sm max-w-none text-gray-700 mb-6"
                        dangerouslySetInnerHTML={{ __html: activeModule.content }} />
                    )}

                    {/* Reflection module */}
                    {activeModule.module_type === 'reflection' && (
                      <div className="mb-6">
                        {activeModule.content && (
                          <div className="bg-teal-50 rounded-lg p-4 mb-4">
                            <p className="text-sm text-teal-800">{activeModule.content}</p>
                          </div>
                        )}
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Your reflection
                        </label>
                        <textarea
                          value={reflectionText}
                          onChange={e => setReflectionText(e.target.value)}
                          rows={5}
                          placeholder="Write your reflective response here..."
                          className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                        />
                        <button
                          onClick={() => saveReflection(activeModule.id)}
                          disabled={savingReflection || !reflectionText.trim()}
                          className="mt-2 bg-teal-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-teal-700 transition disabled:opacity-50">
                          {savingReflection ? 'Saving...' : 'Save reflection & mark complete'}
                        </button>
                      </div>
                    )}

                    {/* Download module */}
                    {activeModule.module_type === 'download' && activeModule.download_url && (
                      <div className="mb-6">
                        <a href={activeModule.download_url} target="_blank" rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 bg-gray-800 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-900 transition">
                          📄 Download resource
                        </a>
                      </div>
                    )}

                    {/* Mark complete button */}
                    {activeModule.module_type !== 'reflection' &&
                     activeModule.module_type !== 'quiz' &&
                     progress[activeModule.id] !== 'completed' && (
                      <button
                        onClick={() => markModuleComplete(activeModule.id)}
                        className="w-full bg-teal-600 text-white py-3 rounded-lg font-medium hover:bg-teal-700 transition">
                        Mark as complete →
                      </button>
                    )}

                    {/* Navigate between modules */}
                    <div className="flex justify-between mt-4">
                      {modules.findIndex((m: any) => m.id === activeModuleId) > 0 && (
                        <button
                          onClick={() => {
                            const idx = modules.findIndex((m: any) => m.id === activeModuleId)
                            setActiveModuleId(modules[idx - 1].id)
                          }}
                          className="text-sm text-gray-500 hover:text-teal-600 transition">
                          ← Previous
                        </button>
                      )}
                      <div className="ml-auto">
                        {modules.findIndex((m: any) => m.id === activeModuleId) < modules.length - 1 && (
                          <button
                            onClick={() => {
                              const idx = modules.findIndex((m: any) => m.id === activeModuleId)
                              setActiveModuleId(modules[idx + 1].id)
                            }}
                            className="text-sm text-gray-500 hover:text-teal-600 transition">
                            Next →
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-white rounded-xl shadow-sm p-12 text-center text-gray-400">
                  Select a module from the left to begin
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </main>
  )
}
