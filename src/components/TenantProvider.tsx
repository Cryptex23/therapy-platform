'use client'
import { createContext, useContext, useEffect } from 'react'
import type { Tenant } from '@/lib/tenant'

const TenantContext = createContext<Tenant | null>(null)

export function useTenant() {
  return useContext(TenantContext)
}

export default function TenantProvider({
  tenant,
  children,
}: {
  tenant: Tenant
  children: React.ReactNode
}) {
  // Inject CSS variables for tenant branding
  useEffect(() => {
    const root = document.documentElement
    root.style.setProperty('--color-primary', tenant.primary_color)
    root.style.setProperty('--color-secondary', tenant.secondary_color)
    root.style.setProperty('--color-background', tenant.background_color)
  }, [tenant])

  return (
    <TenantContext.Provider value={tenant}>
      {children}
    </TenantContext.Provider>
  )
}