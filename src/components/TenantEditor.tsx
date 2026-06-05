'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import NavBar from '@/components/NavBar'

export default function TenantEditor({ tenant, tenantAdmins }: { tenant: any, tenantAdmins: any[] }) {
  const router = useRouter()
  const [form, setForm] = useState(tenant)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [newAdminEmail, setNewAdminEmail] = useState('')
  const [addingAdmin, setAddingAdmin] = useState(false)
  const [admins, setAdmins] = useState(tenantAdmins)
  const [logoFile, setLogoFile] = useState<File | null>(null)

  const update = (field: string, value: any) => setForm((f: any) => ({ ...f, [field]: value }))

  const handleSave = async () => {
    setSaving(true)
    const supabase = createClient()

    let logoUrl = form.logo_url
    if (logoFile) {
      const path = `${tenant.id}/logo-${Date.now()}.${logoFile.name.split('.').pop()}`
      const { data } = await supabase.storage.from('tenant-assets').upload(path, logoFile, { upsert: true })
      if (data) {
        const { data: urlData } = supabase.storage.from('tenant-assets').getPublicUrl(path)
        logoUrl = urlData.publicUrl
      }
    }

    await supabase.from('tenants').update({
      ...form,
      logo_url: logoUrl,
      updated_at: new Date().toISOString(),
    }).eq('id', tenant.id)

    setSaved(true)
    setSaving(false)
    setTimeout(() => setSaved(false), 3000)
  }

  const addAdmin = async () => {
    if (!newAdminEmail) return
    setAddingAdmin(true)
    const supabase = createClient()

    const { data: profile } = await supabase
      .from('profiles').select('id, full_name, email').eq('email', newAdminEmail).single()

    if (!profile) {
      alert('No user found with that email. They must sign up first.')
      setAddingAdmin(false)
      return
    }

    const { data } = await supabase.from('tenant_admins').insert({
      tenant_id: tenant.id,
      user_id: profile.id,
      role: 'admin',
    }).select('*, user:profiles(full_name, email)').single()

    if (data) setAdmins(a => [...a, data])
    setNewAdminEmail('')
    setAddingAdmin(false)
  }

  const removeAdmin = async (id: string) => {
    const supabase = createClient()
    await supabase.from('tenant_admins').delete().eq('id', id)
    setAdmins(a => a.filter(x => x.id !== id))
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <NavBar role="admin" fullName="Admin" isAdmin={true} />
      <div className="max-w-3xl mx-auto px-8 py-10">
        <div className="flex items-center gap-3 mb-8">
          <button onClick={() => router.push('/admin/tenants')}
            className="text-sm text-gray-500 hover:text-teal-600 transition">
            ← Back
          </button>
          <h2 className="text-2xl font-bold text-gray-800">Edit tenant: {tenant.name}</h2>
        </div>

        <div className="space-y-6">

          {/* Basic info */}
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <h3 className="font-semibold text-gray-800 mb-4">Basic information</h3>
            <div className="grid grid-cols-2 gap-4">
              {[
                { field: 'name', label: 'Organisation name' },
                { field: 'tagline', label: 'Tagline' },
                { field: 'contact_email', label: 'Contact email', type: 'email' },
                { field: 'subdomain', label: 'Subdomain' },
                { field: 'custom_domain', label: 'Custom domain' },
              ].map(({ field, label, type }) => (
                <div key={field}>
                  <label className="block text-xs font-medium text-gray-500 mb-1">{label}</label>
                  <input type={type || 'text'} value={form[field] || ''}
                    onChange={e => update(field, e.target.value)}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
                </div>
              ))}
            </div>
          </div>

          {/* Branding */}
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <h3 className="font-semibold text-gray-800 mb-4">Branding</h3>
            <div className="grid grid-cols-3 gap-4 mb-4">
              {[
                { field: 'primary_color', label: 'Primary colour' },
                { field: 'secondary_color', label: 'Secondary colour' },
                { field: 'background_color', label: 'Background colour' },
              ].map(({ field, label }) => (
                <div key={field}>
                  <label className="block text-xs font-medium text-gray-500 mb-1">{label}</label>
                  <div className="flex items-center gap-2">
                    <input type="color" value={form[field] || '#000000'}
                      onChange={e => update(field, e.target.value)}
                      className="w-10 h-10 rounded cursor-pointer border border-gray-200" />
                    <input value={form[field] || ''} onChange={e => update(field, e.target.value)}
                      className="flex-1 border border-gray-200 rounded-lg px-2 py-2 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-teal-500" />
                  </div>
                </div>
              ))}
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Logo</label>
              {form.logo_url && (
                <img src={form.logo_url} alt="Logo" className="h-12 mb-2 rounded" />
              )}
              <input type="file" accept="image/*"
                onChange={e => setLogoFile(e.target.files?.[0] || null)}
                className="w-full text-sm text-gray-500 file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:bg-teal-50 file:text-teal-700" />
            </div>
          </div>

          {/* Footer */}
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <h3 className="font-semibold text-gray-800 mb-4">Footer & powered-by</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Footer text</label>
                <input value={form.footer_text || ''} onChange={e => update('footer_text', e.target.value)}
                  placeholder="e.g. © 2025 Mindful Therapy Practice"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Powered-by label</label>
                  <input value={form.footer_link_label || ''} onChange={e => update('footer_link_label', e.target.value)}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Powered-by URL</label>
                  <input value={form.footer_link_url || ''} onChange={e => update('footer_link_url', e.target.value)}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
                </div>
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={form.show_powered_by}
                  onChange={e => update('show_powered_by', e.target.checked)}
                  className="w-4 h-4 text-teal-600 rounded" />
                <span className="text-sm text-gray-600">Show powered-by link in footer</span>
              </label>

              {/* Footer preview */}
              <div className="border border-gray-200 rounded-lg p-3 bg-gray-50">
                <p className="text-xs text-gray-400 mb-1">Preview:</p>
                <div className="flex justify-between items-center text-xs text-gray-500">
                  <span>{form.footer_text || '© 2025 ' + form.name}</span>
                  {form.show_powered_by && (
                    <span className="text-teal-600 underline">{form.footer_link_label}</span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Sub-admins */}
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <h3 className="font-semibold text-gray-800 mb-4">Sub-admins</h3>
            <p className="text-xs text-gray-500 mb-4">
              Sub-admins can approve therapists, manage discount codes, and configure settings for this tenant.
              You as master admin can always override their decisions.
            </p>

            {admins.length > 0 && (
              <div className="space-y-2 mb-4">
                {admins.map((a: any) => (
                  <div key={a.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="text-sm font-medium text-gray-700">{a.user?.full_name || 'Unknown'}</p>
                      <p className="text-xs text-gray-400">{a.user?.email}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">{a.role}</span>
                      <button onClick={() => removeAdmin(a.id)}
                        className="text-xs text-red-400 hover:text-red-600 transition">Remove</button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="flex gap-2">
              <input value={newAdminEmail} onChange={e => setNewAdminEmail(e.target.value)}
                placeholder="admin@email.com — must have an account"
                className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
              <button onClick={addAdmin} disabled={addingAdmin || !newAdminEmail}
                className="bg-teal-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-teal-700 transition disabled:opacity-50">
                {addingAdmin ? 'Adding...' : 'Add admin'}
              </button>
            </div>
          </div>

          <button onClick={handleSave} disabled={saving}
            className="w-full bg-teal-600 text-white py-3 rounded-xl font-medium hover:bg-teal-700 transition disabled:opacity-50">
            {saving ? 'Saving...' : saved ? '✓ Saved!' : 'Save changes'}
          </button>
        </div>
      </div>
    </main>
  )
}