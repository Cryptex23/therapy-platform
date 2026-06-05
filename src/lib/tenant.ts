import { createClient } from '@/lib/supabase/server'

export type Tenant = {
  id: string
  slug: string
  name: string
  tagline: string | null
  subdomain: string | null
  custom_domain: string | null
  primary_color: string
  secondary_color: string
  background_color: string
  logo_url: string | null
  favicon_url: string | null
  footer_text: string | null
  footer_link_label: string
  footer_link_url: string
  show_powered_by: boolean
  contact_email: string | null
  plan_tier: string
  max_therapists: number
  is_active: boolean
}

export const DEFAULT_TENANT: Tenant = {
  id: 'default',
  slug: 'default',
  name: 'TherapyConnect',
  tagline: 'Therapy that fits your life',
  subdomain: null,
  custom_domain: null,
  primary_color: '#0d9488',
  secondary_color: '#0f766e',
  background_color: '#f0fdfa',
  logo_url: null,
  favicon_url: null,
  footer_text: null,
  footer_link_label: 'TherapyConnect',
  footer_link_url: 'https://therapyconnect-app.vercel.app',
  show_powered_by: false,
  contact_email: null,
  plan_tier: 'enterprise',
  max_therapists: 9999,
  is_active: true,
}

export async function getTenantFromHostname(hostname: string): Promise<Tenant> {
  try {
    const supabase = await createClient()

    // Strip port for local dev
    const host = hostname.split(':')[0]

    // Check if it's the main domain
    const mainDomains = [
      'therapyconnect-app.vercel.app',
      'localhost',
      '127.0.0.1',
    ]
    if (mainDomains.some(d => host === d || host.endsWith(d))) {
      return DEFAULT_TENANT
    }

    // Check for subdomain — e.g. drsmith.therapyconnect-app.vercel.app
    const subdomainMatch = host.match(/^([^.]+)\.therapyconnect/)
    if (subdomainMatch) {
      const slug = subdomainMatch[1]
      const { data } = await supabase
        .from('tenants')
        .select('*')
        .eq('subdomain', slug)
        .eq('is_active', true)
        .single()
      if (data) return data as Tenant
    }

    // Check for custom domain
    const { data } = await supabase
      .from('tenants')
      .select('*')
      .eq('custom_domain', host)
      .eq('is_active', true)
      .single()

    if (data) return data as Tenant
  } catch (err) {
    // Fall through to default
  }

  return DEFAULT_TENANT
}