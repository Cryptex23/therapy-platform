'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import NavBar from '@/components/NavBar'

const PLAN_DETAILS = {
  solo: { label: 'Solo', maxTherapists: 1, price: '£49/month', features: ['1 therapist', 'Subdomain', 'Custom branding'] },
  practice: { label: 'Practice', maxTherapists: 10, price: '£149/month', features: ['Up to 10 therapists', 'Custom domain', 'Sub-admin panel', 'Custom policies'] },
  enterprise: { label: 'Enterprise', maxTherapists: 999, price: 'Custom', features: ['Unlimited therapists', 'Full white label', 'Priority support', 'Custom features'] },
}

export default function AdminTenants({ tenants }: { tenants: any[] }) {
  const [list, setList] = useState(tenants)
  const [showForm, setShowForm] = useState(false)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({
    name: '',
    slug: '',
    subdomain: '',
    custom_domain: '',
    plan_tier: 'solo',
    primary_color: '#0d9488',
    secondary_color: '#0f766e',
    background_color: '#f0fdfa',
    footer_text: '',
    footer_link_label: 'Powered by TherapyConnect',
    footer_link_url: 'https://therapyconnect-app.vercel.app',
    show_powered_by: true,
    contact_email: '',
    tagline: '',
  })

  const updateForm = (field: string, value: any) =>
    setForm(f => ({ ...f, [field]: value }))

  const handleCreate = async () => {
    if (!form.name || !form.slug) return
    setSaving(true)
    const supabase = createClient()
    const maxTherapists = PLAN_DETAILS[form.plan_tier as keyof typeof PLAN_DETAILS].maxTherapists
    const { data, error } = await supabase
      .from('tenants')
      .insert({
        ...form,
        subdomain: form.subdomain || form.slug,
        max_therapists: maxTherapists,
        is_active: true,
      })
      .select('*, owner:profiles(full_name, email)')
      .single()

    if (!error && data) {
      setList(l => [data, ...l])
      setShowForm(false)
      setForm({
        name: '', slug: '', subdomain: '', custom_domain: '',
        plan_tier: 'solo', primary_color: '#0d9488',
        secondary_color: '#0f766e', background_color: '#f0fdfa',
        footer_text: '', footer_link_label: 'Powered by TherapyConnect',
        footer_link_url: 'https://therapyconnect-app.vercel.app',
        show_powered_by: true, contact_email: '', tagline: '',
      })
    }
    setSaving(false)
  }

  const toggleActive = async (id: string, current: boolean) => {
    const supabase = createClient()
    await supabase.from('tenants').update({ is_active: !current }).eq('id', id)
    setList(l => l.map(t => t.id === id ? { ...t, is_active: !current } : t))
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <NavBar role="admin" fullName="Admin" isAdmin={true} />
      <div className="max-w-5xl mx-auto px-8 py-10">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">White label tenants</h2>
            <p className="text-gray-500 text-sm mt-1">Manage branded instances of the platform</p>
          </div>
          <button onClick={() => setShowForm(!showForm)}
            className="bg-teal-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-teal-700 transition">
            + New tenant
          </button>
        </div>

        {/* Plan overview */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          {Object.entries(PLAN_DETAILS).map(([key, plan]) => (
            <div key={key} className="bg-white rounded-xl p-5 shadow-sm">
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-semibold text-gray-800">{plan.label}</h3>
                <span className="text-sm font-bold text-teal-600">{plan.price}</span>
              </div>
              <ul className="space-y-1">
                {plan.features.map(f => (
                  <li key={f} className="text-xs text-gray-500 flex items-center gap-1">
                    <span className="text-teal-500">✓</span> {f}
                  </li>
                ))}
              </ul>
              <p className="text-xs text-gray-400 mt-2">
                {list.filter(t => t.plan_tier === key).length} active
              </p>
            </div>
          ))}
        </div>

        {/* Create form */}
        {showForm && (
          <div className="bg-white rounded-xl p-6 shadow-sm mb-6">
            <h3 className="font-semibold text-gray-800 mb-4">Create new tenant</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Organisation name</label>
                <input value={form.name} onChange={e => updateForm('name', e.target.value)}
                  placeholder="e.g. Mindful Therapy Practice"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Slug (URL identifier)</label>
                <input value={form.slug} onChange={e => updateForm('slug', e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
                  placeholder="e.g. mindful-therapy"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-teal-500" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Subdomain</label>
                <div className="flex items-center gap-1">
                  <input value={form.subdomain || form.slug} onChange={e => updateForm('subdomain', e.target.value)}
                    placeholder="mindful-therapy"
                    className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
                  <span className="text-xs text-gray-400">.therapyconnect.app</span>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Custom domain (optional)</label>
                <input value={form.custom_domain} onChange={e => updateForm('custom_domain', e.target.value)}
                  placeholder="therapy.yourdomain.com"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Plan tier</label>
                <select value={form.plan_tier} onChange={e => updateForm('plan_tier', e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500">
                  <option value="solo">Solo — £49/month</option>
                  <option value="practice">Practice — £149/month</option>
                  <option value="enterprise">Enterprise — custom</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Contact email</label>
                <input type="email" value={form.contact_email} onChange={e => updateForm('contact_email', e.target.value)}
                  placeholder="admin@theirdomain.com"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Tagline</label>
                <input value={form.tagline} onChange={e => updateForm('tagline', e.target.value)}
                  placeholder="e.g. Professional therapy for everyone"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
              </div>

              {/* Branding colours */}
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Primary colour</label>
                <div className="flex items-center gap-2">
                  <input type="color" value={form.primary_color}
                    onChange={e => updateForm('primary_color', e.target.value)}
                    className="w-10 h-10 rounded cursor-pointer border border-gray-200" />
                  <input value={form.primary_color} onChange={e => updateForm('primary_color', e.target.value)}
                    className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-teal-500" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Background colour</label>
                <div className="flex items-center gap-2">
                  <input type="color" value={form.background_color}
                    onChange={e => updateForm('background_color', e.target.value)}
                    className="w-10 h-10 rounded cursor-pointer border border-gray-200" />
                  <input value={form.background_color} onChange={e => updateForm('background_color', e.target.value)}
                    className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-teal-500" />
                </div>
              </div>

              {/* Footer settings */}
              <div className="col-span-2 border-t border-gray-100 pt-4">
                <h4 className="text-xs font-medium text-gray-500 mb-3">Footer settings</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Footer text</label>
                    <input value={form.footer_text} onChange={e => updateForm('footer_text', e.target.value)}
                      placeholder="e.g. © 2025 Mindful Therapy"
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Powered-by link label</label>
                    <input value={form.footer_link_label} onChange={e => updateForm('footer_link_label', e.target.value)}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Powered-by link URL</label>
                    <input value={form.footer_link_url} onChange={e => updateForm('footer_link_url', e.target.value)}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
                  </div>
                  <div className="flex items-center gap-3 pt-4">
                    <input type="checkbox" checked={form.show_powered_by}
                      onChange={e => updateForm('show_powered_by', e.target.checked)}
                      className="w-4 h-4 text-teal-600 rounded" id="show_powered_by" />
                    <label htmlFor="show_powered_by" className="text-sm text-gray-600 cursor-pointer">
                      Show powered-by link in footer
                    </label>
                  </div>
                </div>
              </div>
            </div>

            {/* Preview */}
            <div className="mt-4 border border-gray-200 rounded-xl p-4 bg-gray-50">
              <p className="text-xs font-medium text-gray-500 mb-2">Footer preview:</p>
              <div className="flex justify-between items-center text-xs text-gray-400">
                <span>{form.footer_text || '© 2025 ' + (form.name || 'Organisation name')}</span>
                {form.show_powered_by && (
                  <span className="text-teal-600">{form.footer_link_label}</span>
                )}
              </div>
            </div>

            <div className="flex gap-3 mt-4">
              <button onClick={handleCreate} disabled={saving || !form.name || !form.slug}
                className="flex-1 bg-teal-600 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-teal-700 transition disabled:opacity-50">
                {saving ? 'Creating...' : 'Create tenant'}
              </button>
              <button onClick={() => setShowForm(false)}
                className="flex-1 border border-gray-200 py-2.5 rounded-lg text-sm hover:bg-gray-50 transition">
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Tenants list */}
        <div className="space-y-4">
          {list.length === 0 ? (
            <div className="text-center py-16 text-gray-400 bg-white rounded-xl shadow-sm">
              No white label tenants yet
            </div>
          ) : (
            list.map(tenant => (
              <div key={tenant.id} className="bg-white rounded-xl p-5 shadow-sm">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-sm"
                      style={{ backgroundColor: tenant.primary_color }}>
                      {tenant.name[0]}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-gray-800">{tenant.name}</h3>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                          tenant.plan_tier === 'enterprise' ? 'bg-purple-100 text-purple-700' :
                          tenant.plan_tier === 'practice' ? 'bg-blue-100 text-blue-700' :
                          'bg-gray-100 text-gray-600'
                        }`}>
                          {tenant.plan_tier}
                        </span>
                        <span className={`text-xs px-2 py-0.5 rounded-full ${
                          tenant.is_active ? 'bg-teal-100 text-teal-700' : 'bg-red-100 text-red-600'
                        }`}>
                          {tenant.is_active ? 'Active' : 'Disabled'}
                        </span>
                      </div>
                      <p className="text-xs text-gray-400 mt-0.5">
                        {tenant.subdomain}.therapyconnect.app
                        {tenant.custom_domain && ` · ${tenant.custom_domain}`}
                      </p>
                      {tenant.show_powered_by && (
                        <p className="text-xs text-teal-500 mt-0.5">
                          Footer: "{tenant.footer_link_label}" → {tenant.footer_link_url}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <a href={`/admin/tenants/${tenant.id}`}
                      className="text-xs border border-gray-200 px-3 py-1.5 rounded-lg hover:bg-gray-50 transition">
                      Edit
                    </a>
                    <button onClick={() => toggleActive(tenant.id, tenant.is_active)}
                      className={`text-xs px-3 py-1.5 rounded-lg transition ${
                        tenant.is_active
                          ? 'bg-red-50 text-red-600 hover:bg-red-100'
                          : 'bg-teal-50 text-teal-600 hover:bg-teal-100'
                      }`}>
                      {tenant.is_active ? 'Disable' : 'Enable'}
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </main>
  )
}