import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import NavBar from '@/components/NavBar'

const CATEGORY_LABELS: Record<string, string> = {
  clinical_skills: '🧠 Clinical skills',
  ethics: '⚖️ Ethics & law',
  self_care: '💚 Therapist self-care',
  specialist: '🎯 Specialist areas',
  business: '💼 Practice business',
  legal: '📋 Legal & safeguarding',
  supervision: '👥 Supervision',
  research: '🔬 Research & evidence',
}

export default async function CPDPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: profile } = user
    ? await supabase.from('profiles').select('role, full_name, avatar_url').eq('id', user.id).single()
    : { data: null }

  const { data: courses } = await supabase
    .from('cpd_courses')
    .select('*')
    .eq('is_published', true)
    .order('is_featured', { ascending: false })
    .order('created_at', { ascending: false })

  const { data: enrollments } = user ? await supabase
    .from('cpd_enrollments')
    .select('course_id, status, progress_percentage')
    .eq('therapist_id', user.id) : { data: [] }

  const enrolledIds = new Set((enrollments || []).map(e => e.course_id))
  const enrollmentMap = Object.fromEntries(
    (enrollments || []).map(e => [e.course_id, e])
  )

  const featured = (courses || []).filter(c => c.is_featured)
  const all = courses || []

  const categories = [...new Set(all.map(c => c.category))]

  return (
    <main className="min-h-screen bg-gray-50">
      <NavBar
        role={profile?.role || 'client'}
        fullName={profile?.full_name || ''}
        avatarUrl={profile?.avatar_url}
      />

      <div className="max-w-5xl mx-auto px-8 py-10">
        <div className="mb-10">
          <h1 className="text-3xl font-bold text-gray-800 mb-3">
            CPD courses for therapists
          </h1>
          <p className="text-gray-500 text-lg">
            Accredited continuing professional development to advance your practice.
            All courses count towards your annual CPD hours.
          </p>
        </div>

        {/* Featured */}
        {featured.length > 0 && (
          <div className="mb-10">
            <h2 className="text-lg font-semibold text-gray-700 mb-4">Featured courses</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {featured.map(course => (
                <CourseCard
                  key={course.id}
                  course={course}
                  enrollment={enrollmentMap[course.id]}
                  isEnrolled={enrolledIds.has(course.id)}
                  isLoggedIn={!!user}
                />
              ))}
            </div>
          </div>
        )}

        {/* By category */}
        {categories.map(cat => {
          const catCourses = all.filter(c => c.category === cat)
          if (catCourses.length === 0) return null
          return (
            <div key={cat} className="mb-10">
              <h2 className="text-lg font-semibold text-gray-700 mb-4">
                {CATEGORY_LABELS[cat] || cat}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {catCourses.map(course => (
                  <CourseCard
                    key={course.id}
                    course={course}
                    enrollment={enrollmentMap[course.id]}
                    isEnrolled={enrolledIds.has(course.id)}
                    isLoggedIn={!!user}
                  />
                ))}
              </div>
            </div>
          )
        })}

        {all.length === 0 && (
          <div className="text-center py-20 text-gray-400">
            <p className="text-4xl mb-4">📚</p>
            <p className="text-lg">Courses coming soon</p>
            <p className="text-sm mt-2">Check back shortly for new CPD content</p>
          </div>
        )}
      </div>
    </main>
  )
}

function CourseCard({ course, enrollment, isEnrolled, isLoggedIn }: any) {
  const LEVEL_COLORS: Record<string, string> = {
    beginner: 'bg-green-100 text-green-700',
    intermediate: 'bg-amber-100 text-amber-700',
    advanced: 'bg-red-100 text-red-700',
    all: 'bg-blue-100 text-blue-700',
  }

  const progress = enrollment?.progress_percentage || 0
  const isCompleted = enrollment?.status === 'completed'

  return (
    <div className="bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-md transition">
      {course.thumbnail_url ? (
        <img src={course.thumbnail_url} alt={course.title}
          className="w-full h-36 object-cover" />
      ) : (
        <div className="w-full h-36 bg-gradient-to-br from-teal-400 to-blue-500 flex items-center justify-center">
          <span className="text-4xl">📚</span>
        </div>
      )}

      <div className="p-4">
        <div className="flex items-center gap-2 mb-2 flex-wrap">
          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${LEVEL_COLORS[course.level]}`}>
            {course.level}
          </span>
          <span className="text-xs text-gray-400">{course.cpd_hours}h CPD</span>
          {course.accredited_by && (
            <span className="text-xs text-teal-600">✓ {course.accredited_by}</span>
          )}
          {isCompleted && (
            <span className="text-xs bg-teal-100 text-teal-700 px-2 py-0.5 rounded-full">
              ✓ Completed
            </span>
          )}
        </div>

        <h3 className="font-semibold text-gray-800 mb-1 line-clamp-2">{course.title}</h3>
        <p className="text-xs text-gray-500 mb-3 line-clamp-2">{course.short_description}</p>

        {isEnrolled && !isCompleted && (
          <div className="mb-3">
            <div className="flex justify-between text-xs text-gray-500 mb-1">
              <span>Progress</span>
              <span>{progress}%</span>
            </div>
            <div className="w-full bg-gray-100 rounded-full h-1.5">
              <div className="bg-teal-500 h-1.5 rounded-full transition-all"
                style={{ width: `${progress}%` }} />
            </div>
          </div>
        )}

        <div className="flex items-center justify-between">
          <div>
            {course.is_free ? (
              <span className="text-sm font-bold text-green-600">Free</span>
            ) : (
              <span className="text-sm font-bold text-gray-800">£{course.price_gbp}</span>
            )}
          </div>
          <Link href={`/cpd/${course.id}`}
            className={`text-sm px-3 py-1.5 rounded-lg font-medium transition ${
              isEnrolled
                ? 'bg-teal-600 text-white hover:bg-teal-700'
                : 'bg-gray-800 text-white hover:bg-gray-900'
            }`}>
            {isCompleted ? 'Review' : isEnrolled ? 'Continue →' : 'View course'}
          </Link>
        </div>
      </div>
    </div>
  )
}