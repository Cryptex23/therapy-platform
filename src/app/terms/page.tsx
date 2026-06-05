import Link from 'next/link'

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm px-8 py-4 flex justify-between items-center">
        <Link href="/" className="text-lg font-semibold text-teal-700">TherapyConnect</Link>
        <Link href="/" className="text-sm text-gray-500 hover:text-teal-600">← Back</Link>
      </nav>
      <div className="max-w-3xl mx-auto px-8 py-12">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Terms of Service</h1>
        <p className="text-gray-500 mb-8">Last updated: {new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</p>

        <div className="space-y-8">
          {[
            {
              title: '1. Platform nature',
              content: 'TherapyConnect is a technology platform connecting independent therapists with clients. We are not a healthcare provider. Therapists are independent practitioners responsible for their own practice, licensure, and compliance.',
            },
            {
              title: '2. Therapist responsibilities',
              content: 'Therapists using TherapyConnect are responsible for: maintaining appropriate professional qualifications and registration; holding valid professional indemnity insurance; complying with their professional body\'s code of ethics; obtaining appropriate consent from clients; complying with data protection law as an independent data controller.',
            },
            {
              title: '3. Client responsibilities',
              content: 'Clients are responsible for providing accurate information, attending booked sessions or cancelling within the cancellation window, and treating therapists with respect.',
            },
            {
              title: '4. Payments',
              content: 'Payments are processed via Stripe or Razorpay. TherapyConnect charges a platform fee per session. Refunds are subject to the cancellation policy displayed at booking. Chargebacks are the responsibility of the therapist whose Stripe/Razorpay account received the payment.',
            },
            {
              title: '5. Pay forward fund',
              content: 'Contributions to the Pay Forward Fund are voluntary and non-refundable. Grants from the fund are made at the sole discretion of TherapyConnect administration. Contributors have no right to determine how funds are allocated.',
            },
            {
              title: '6. Limitation of liability',
              content: 'TherapyConnect is a technology platform only. We are not liable for the quality of therapy provided, any clinical outcomes, therapist conduct, or any loss arising from use of the platform beyond the amount paid to us in platform fees.',
            },
            {
              title: '7. Governing law',
              content: 'These terms are governed by the laws of England and Wales. Disputes are subject to the exclusive jurisdiction of the courts of England and Wales.',
            },
            {
              title: '8. Contact',
              content: 'For any questions: support@therapyconnect.app',
            },
          ].map(section => (
            <section key={section.title}>
              <h2 className="text-xl font-semibold text-gray-800 mb-3">{section.title}</h2>
              <p className="text-gray-600">{section.content}</p>
            </section>
          ))}
        </div>
      </div>
    </main>
  )
}