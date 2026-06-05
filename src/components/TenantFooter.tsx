'use client'
import { useTenant } from '@/components/TenantProvider'

export default function TenantFooter() {
  const tenant = useTenant()
  if (!tenant) return null

  return (
    <footer className="w-full py-4 px-8 border-t border-gray-100 bg-white mt-auto">
      <div className="max-w-5xl mx-auto flex flex-wrap justify-between items-center gap-2">
        <div className="text-xs text-gray-400">
          {tenant.footer_text && <span>{tenant.footer_text} · </span>}
          {tenant.contact_email && (
            <a href={`mailto:${tenant.contact_email}`}
              className="hover:text-teal-600 transition">
              {tenant.contact_email}
            </a>
          )}
        </div>
        {tenant.show_powered_by && (
          <a href={tenant.footer_link_url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-gray-400 hover:text-teal-600 transition">
            {tenant.footer_link_label}
          </a>
        )}
      </div>

<footer className="w-full py-4 px-8 border-t border-gray-100 bg-white mt-auto">
  <div className="max-w-5xl mx-auto flex flex-wrap justify-between items-center gap-2">
    <div className="flex gap-4 text-xs text-gray-400">
      {tenant.footer_text && <span>{tenant.footer_text}</span>}
      <a href="/privacy" className="hover:text-teal-600 transition">Privacy policy</a>
      <a href="/terms" className="hover:text-teal-600 transition">Terms of service</a>
      {tenant.contact_email && (
        <a href={`mailto:${tenant.contact_email}`} className="hover:text-teal-600 transition">
          Contact
        </a>
      )}
    </div>
    {tenant.show_powered_by && (
      <a href={tenant.footer_link_url} target="_blank" rel="noopener noreferrer"
        className="text-xs text-gray-400 hover:text-teal-600 transition">
        {tenant.footer_link_label}
      </a>
    )}
  </div>
</footer>

    </footer>
  )
}
