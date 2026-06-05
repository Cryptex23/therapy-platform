'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import NavBar from '@/components/NavBar'

const CATEGORIES = [
  { value: 'clinical_skills', label: 'Clinical skills' },
  { value: 'ethics', label: 'Ethics & law' },
  { value: 'self_care', label: 'Therapist self-care' },
  { value: 'specialist', label: 'Specialist areas' },
  { value: 'business', label: 'Practice business' },
  { value: 'legal', label: 'Legal & safeguarding' },
  { value: 'supervision', label: 'Supervision' },
  { value: 'research', label: 'Research & evidence' },
]

export default function AdminCPD({
  courses,
  pendingCerts,
  adminId,
}: {
  courses: any[]
  pendingCerts: any[]
  adminId: string
}) {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<'courses' | 'certificates'>('courses')
  const [courseList, setCourseList] = useState(courses)
  const [certList, setCertList] = useState(pendingCerts)
  const [showForm, setShowForm] = useState(false)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({
    title: '',
    short_description: '',
    description: '',
    category: 'clinical_skills',
    level: 'all',
    cpd_hours: 1,
    price_gbp: 0,
    is_free: true,
    certificate_enabled: true,
    accredited_by: '',
    what_you_learn: '',
  })

  const update = (field: string, value: any) =>
    setForm(f => ({ ...f, [field]: value }))

  const handleCreate = async () => {
    if (!form.title) return
    setSaving(true)
    const supabase = createClient()
    const { data } = await supabase
      .from('cpd_courses')
      .insert({
        ...form,
        is_free: form.price_gbp === 0,
        what_you_learn: form.what_you_learn
          .split('\n')
          .map((s: string) => s.trim())
          .filter(Boolean),
        is_published: false,
        created_by: adminId,
      })
      .select()
      .single()

    if (data) {
      setCourseList(l => [data, ...l])
      setShowForm(false)
      router.push(`/admin/cpd/${data.id}`)
    }
    setSaving(false)
  }

  const togglePublish = async (id: string, current: boolean) => {
    const supabase = createClient()
    await supabase.from('cpd_courses')
      .update({ is_published: !current })
      .eq('id', id)
    setCourseList(l => l.map(c =>
      c.id === id ? { ...c, is_published: !current } : c
    ))
  }

  const approveCertificate = async (enrollmentId: string) => {
    const supabase = createClient()
    await supabase.from('cpd_enrollments').update({
      certificate_approved: true,
      certificate_approved_by: adminId,
      certificate_approved_at: new Date().toISOString(),
    }).eq('id', enrollmentId)
    setCertList(l => l.filter(c => c.id !== enrollmentId))
  }

  const rejectCertificate = async (enrollmentId: string) => {
    const supabase = createClient()
    // Reset completion so therapist needs to redo
    await supabase.from('cpd_enrollments').update({
      status: 'active',
      completed_at: null,
      progress_percentage: 80,
    }).eq('id', enrollmentId)
    setCertList(l => l.filter(c => c.id !== enrollmentId))
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <NavBar role="admin" fullName="Admin" isAdmin={true} />
      <div className="max-w-5xl mx-auto px-8 py-10">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">CPD management</h2>
            <p className="text-gray-500 text-sm mt-1">
              Create courses and approve certificates
            </p>
          </div>
          <button onClick={() => setShowForm(!showForm)}
            className="bg-teal-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-teal-700 transition">
            + New course
          </button>
        </div>

        {/* Tabs */}
        <div className="flex rounded-xl overflow-hidden border border-gray-200 mb-6">
          {[
            { key: 'courses', label: `Courses (${courseList.length})` },
            { key: 'certificates', label: `Pending certificates (${certList.length})` },
          ].map(tab => (
            <button key={tab.key}
              onClick={() => setActiveTab(tab.key as any)}
              className={`flex-1 py-2.5 text-sm font-medium transition ${
                activeTab === tab.key
                  ? 'bg-teal-600 text-white'
                  : 'text-gray-500 hover:bg-gray-50'
              }`}>
              {tab.label}
              {tab.key === 'certificates' && certList.length > 0 && (
                <span className="ml-2 bg-red-500 text-white text-xs px-1.5 py-0.5 rounded-full">
                  {certList.length}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Create course form */}
        {showForm && (
          <div className="bg-white rounded-xl p-6 shadow-sm mb-6">
            <h3 className="font-semibold text-gray-800 mb-4">Create new course</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="block text-xs font-medium text-gray-500 mb-1">Course title</label>
                <input value={form.title} onChange={e => update('title', e.target.value)}
                  placeholder="e.g. Trauma-Informed Practice: A Practical Guide"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
              </div>
              <div className="col-span-2">
                <label className="block text-xs font-medium text-gray-500 mb-1">
                  Short description (shown on course card)
                </label>
                <input value={form.short_description}
                  onChange={e => update('short_description', e.target.value)}
                  placeholder="One sentence summary"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
              </div>
              <div className="col-span-2">
                <label className="block text-xs font-medium text-gray-500 mb-1">
                  Full description
                </label>
                <textarea value={form.description}
                  onChange={e => update('description', e.target.value)}
                  rows={3}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Category</label>
                <select value={form.category} onChange={e => update('category', e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500">
                  {CATEGORIES.map(c => (
                    <option key={c.value} value={c.value}>{c.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Level</label>
                <select value={form.level} onChange={e => update('level', e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500">
                  <option value="all">All levels</option>
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">CPD hours</label>
                <input type="number" step="0.5" min="0.5" value={form.cpd_hours}
                  onChange={e => update('cpd_hours', parseFloat(e.target.value))}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">
                  Price (£) — set 0 for free
                </label>
                <input type="number" min="0" step="1" value={form.price_gbp}
                  onChange={e => update('price_gbp', parseFloat(e.target.value))}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">
                  Accredited by (optional)
                </label>
                <input value={form.accredited_by}
                  onChange={e => update('accredited_by', e.target.value)}
                  placeholder="e.g. BACP, UKCP"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
              </div>
              <div>
                <label className="flex items-center gap-2 cursor-pointer mt-5">
                  <input type="checkbox" checked={form.certificate_enabled}
                    onChange={e => update('certificate_enabled', e.target.checked)}
                    className="w-4 h-4 text-teal-600 rounded" />
                  <span className="text-sm text-gray-600">Issue completion certificate</span>
                </label>
              </div>
              <div className="col-span-2">
                <label className="block text-xs font-medium text-gray-500 mb-1">
                  What you'll learn (one item per line)
                </label>
                <textarea value={form.what_you_learn}
                  onChange={e => update('what_you_learn', e.target.value)}
                  rows={4}
                  placeholder="Understand trauma responses in clients&#10;Apply somatic techniques&#10;Develop a trauma-informed approach"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
              </div>
            </div>
            <div className="flex gap-3 mt-4">
              <button onClick={handleCreate} disabled={saving || !form.title}
                className="flex-1 bg-teal-600 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-teal-700 transition disabled:opacity-50">
                {saving ? 'Creating...' : 'Create course & add modules →'}
              </button>
              <button onClick={() => setShowForm(false)}
                className="flex-1 border border-gray-200 py-2.5 rounded-lg text-sm hover:bg-gray-50 transition">
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Courses list */}
        {activeTab === 'courses' && (
          <div className="space-y-3">
            {courseList.length === 0 ? (
              <div className="text-center py-16 text-gray-400 bg-white rounded-xl shadow-sm">
                No courses yet — create your first one above
              </div>
            ) : courseList.map(course => (
              <div key={course.id} className="bg-white rounded-xl p-5 shadow-sm">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-gray-800">{course.title}</h3>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${
                        course.is_published
                          ? 'bg-teal-100 text-teal-700'
                          : 'bg-gray-100 text-gray-500'
                      }`}>
                        {course.is_published ? 'Published' : 'Draft'}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500">
                      {course.cpd_hours}h · {course.category} ·{' '}
                      {course.is_free ? 'Free' : `£${course.price_gbp}`} ·{' '}
                      {course.enrollments?.[0]?.count || 0} enrolled
                    </p>
                  </div>
                  <div className="flex gap-2 ml-4">
                    <a href={`/admin/cpd/${course.id}`}
                      className="text-xs border border-gray-200 px-3 py-1.5 rounded-lg hover:bg-gray-50 transition">
                      Edit modules
                    </a>
                    <button onClick={() => togglePublish(course.id, course.is_published)}
                      className={`text-xs px-3 py-1.5 rounded-lg transition ${
                        course.is_published
                          ? 'bg-red-50 text-red-600 hover:bg-red-100'
                          : 'bg-teal-50 text-teal-600 hover:bg-teal-100'
                      }`}>
                      {course.is_published ? 'Unpublish' : 'Publish'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pending certificates */}
        {activeTab === 'certificates' && (
          <div className="space-y-3">
            {certList.length === 0 ? (
              <div className="text-center py-16 text-gray-400 bg-white rounded-xl shadow-sm">
                No pending certificate approvals
              </div>
            ) : certList.map(cert => (
              <div key={cert.id} className="bg-white rounded-xl p-5 shadow-sm">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-semibold text-gray-800">{cert.therapist?.full_name}</p>
                    <p className="text-sm text-gray-500">{cert.therapist?.email}</p>
                    <p className="text-sm text-teal-700 mt-1">
                      Completed: <strong>{cert.course?.title}</strong>
                    </p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {cert.course?.cpd_hours}h CPD ·{' '}
                      Completed {new Date(cert.completed_at).toLocaleDateString('en-GB', {
                        day: 'numeric', month: 'long', year: 'numeric'
                      })}
                    </p>
                  </div>
                  <div className="flex gap-2 ml-4">
                    <button onClick={() => approveCertificate(cert.id)}
                      className="text-sm px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition font-medium">
                      ✓ Approve certificate
                    </button>
                    <button onClick={() => rejectCertificate(cert.id)}
                      className="text-sm px-4 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition">
                      Reject
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  )
}
