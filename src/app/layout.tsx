import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { headers } from 'next/headers'
import { getTenantFromHostname } from '@/lib/tenant'
import TenantProvider from '@/components/TenantProvider'
import TenantFooter from '@/components/TenantFooter'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'TherapyConnect',
  description: 'Book and manage therapy sessions',
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const headersList = await headers()
  const hostname = headersList.get('host') || 'localhost'
  const tenant = await getTenantFromHostname(hostname)

  return (
    <html lang="en">
      <head>
        {tenant.favicon_url && (
          <link rel="icon" href={tenant.favicon_url} />
        )}
        <meta name="theme-color" content={tenant.primary_color} />
      </head>
      <body className={`${inter.className} flex flex-col min-h-screen`}>
        <TenantProvider tenant={tenant}>
          <div className="flex-1">
            {children}
          </div>
          <TenantFooter />
        </TenantProvider>
      </body>
    </html>
  )
}