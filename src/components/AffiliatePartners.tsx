'use client'
import Link from 'next/link'
import NavBar from '@/components/NavBar'

const CATEGORY_LABELS: Record<string, { label: string; icon: string }> = {
  insurance: { label: 'Professional insurance', icon: '🛡️' },
  banking: { label: 'Business banking', icon: '🏦' },
  software: { label: 'Practice software', icon: '💻' },
  equipment: { label: 'Equipment', icon: '🎧' },
  education: { label: 'Education & training', icon: '📚' },
  wellbeing: { label: 'Therapist wellbeing', icon: '💚' },
}

export default function AffiliatePartners({
  partners,
  profile,
}: {
  partners: any[]
  profile: any
}) {
  const categories = [...new Set(partners.map(p => p.category))]

  return (
    <main className="min-h-screen bg-gray-50">
      <NavBar
        role={profile?.role || 'therapist'}
        fullName={profile?.full_name || ''}
        avatarUrl={profile?.avatar_url}
      />

      <div className="max-w-5xl mx-auto px-8 py-10">
        <div className="mb-10">
          <h1 className="text-3xl font-bold text-gray-800 mb-3">Partner services</h1>
          <p className="text-gray-500 text-lg max-w-2xl">
            Trusted services for independent therapists — insurance, banking, software and more.
            These partners offer special rates or benefits for TherapyConnect members.
          </p>
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 mt-4 text-xs text-amber-700">
            <strong>Disclosure:</strong> Some links on this page are affiliate links.
            TherapyConnect may receive a small commission if you sign up through these links,
            at no extra cost to you. We only partner with services we believe are genuinely
            useful for therapists.
          </div>
        </div>

        {categories.map(cat => {
          const catPartners = partners.filter(p => p.category === cat)
          const { label, icon } = CATEGORY_LABELS[cat] || { label: cat, icon: '🔗' }

          return (
            <div key={cat} className="mb-10">
              <h2 className="text-lg font-semibold text-gray-700 mb-4">
                {icon} {label}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {catPartners.map(partner => (
                  <div key={partner.id}
                    className={`bg-white rounded-xl p-5 shadow-sm hover:shadow-md transition ${
                      partner.is_featured ? 'ring-2 ring-teal-200' : ''
                    }`}>
                    {partner.is_featured && (
                      <span className="text-xs bg-teal-100 text-teal-700 px-2 py-0.5 rounded-full font-medium mb-2 inline-block">
                        ★ Featured
                      </span>
                    )}

                    {partner.logo_url ? (
                      <img src={partner.logo_url} alt={partner.name}
                        className="h-8 object-contain mb-3" />
                    ) : (
                      <h3 className="font-bold text-gray-800 text-lg mb-1">{partner.name}</h3>
                    )}

                    {partner.logo_url && (
                      <h3 className="font-semibold text-gray-800 mb-1">{partner.name}</h3>
                    )}

                    {partner.countries?.length > 0 && (
                      <p className="text-xs text-gray-400 mb-2">
                        {partner.countries.join(' · ')}
                      </p>
                    )}

                    <p className="text-sm text-gray-600 mb-4">{partner.description}</p>

                    {partner.commission_info && (
                      <p className="text-xs text-teal-600 mb-3 font-medium">
                        ✓ {partner.commission_info}
                      </p>
                    )}

                    <a
                      href={partner.affiliate_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block w-full text-center bg-teal-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-teal-700 transition">
                      Visit {partner.name} →
                    </a>
                  </div>
                ))}
              </div>
            </div>
          )
        })}

        {partners.length === 0 && (
          <div className="text-center py-20 text-gray-400">
            No partners listed yet
          </div>
        )}
      </div>
    </main>
  )
}
