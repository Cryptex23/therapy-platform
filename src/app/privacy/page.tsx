import Link from 'next/link'

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm px-8 py-4 flex justify-between items-center">
        <Link href="/" className="text-lg font-semibold text-teal-700">TherapyConnect</Link>
        <Link href="/" className="text-sm text-gray-500 hover:text-teal-600">← Back</Link>
      </nav>
      <div className="max-w-3xl mx-auto px-8 py-12">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Privacy Policy</h1>
        <p className="text-gray-500 mb-8">Last updated: {new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</p>

        <div className="prose prose-gray max-w-none space-y-8">

          <section>
            <h2 className="text-xl font-semibold text-gray-800 mb-3">1. About TherapyConnect</h2>
            <p className="text-gray-600">TherapyConnect is a marketplace platform that connects independent therapists with clients seeking mental health support. TherapyConnect operates as a <strong>data processor</strong> on behalf of therapists, who are independent <strong>data controllers</strong> for their client relationships.</p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-800 mb-3">2. What data we collect</h2>
            <div className="space-y-3 text-gray-600">
              <p><strong>Account data:</strong> Name, email address, profile photo, phone number, timezone.</p>
              <p><strong>For therapists:</strong> Professional credentials, qualifications, insurance details, bank account details (via Stripe/Razorpay — never stored on our servers).</p>
              <p><strong>For clients:</strong> Intake form responses (stored only if your therapist has enabled note storage), booking history.</p>
              <p><strong>Session data:</strong> Booking times, session format, payment records.</p>
              <p><strong>Assessment tools:</strong> By default, assessment scores (PHQ-9, GAD-7 etc.) are processed in your browser only and are <strong>not stored</strong> on our servers.</p>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-800 mb-3">3. How we use your data</h2>
            <ul className="list-disc pl-5 space-y-2 text-gray-600">
              <li>To provide the booking and session management platform</li>
              <li>To process payments (via Stripe or Razorpay — subject to their privacy policies)</li>
              <li>To send session reminders and confirmations</li>
              <li>To improve the platform and fix issues</li>
              <li>We do not sell your data to third parties</li>
              <li>We do not use your data for advertising</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-800 mb-3">4. Therapists as data controllers</h2>
            <p className="text-gray-600">Each therapist on TherapyConnect is an independent professional and data controller for their client relationships. If you are a client, your therapist is responsible for how they use and store your clinical information. Please review your therapist's own privacy policy and consent form.</p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-800 mb-3">5. Data storage and security</h2>
            <p className="text-gray-600">Your data is stored on Supabase infrastructure hosted in the EU (Ireland). All data is encrypted in transit (HTTPS) and at rest. We use Row Level Security to ensure users can only access their own data.</p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-800 mb-3">6. Your rights</h2>
            <div className="space-y-2 text-gray-600">
              <p>Under UK GDPR and applicable data protection law, you have the right to:</p>
              <ul className="list-disc pl-5 space-y-1">
                <li><strong>Access</strong> your data — download from My Data in your profile</li>
                <li><strong>Rectification</strong> — update your profile at any time</li>
                <li><strong>Erasure</strong> — delete your account from your profile settings</li>
                <li><strong>Portability</strong> — export your data in JSON format</li>
                <li><strong>Object</strong> — contact us to object to any processing</li>
              </ul>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-800 mb-3">7. Cookies</h2>
            <p className="text-gray-600">We use only essential cookies required for authentication and session management. We do not use tracking or advertising cookies.</p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-800 mb-3">8. Contact</h2>
            <p className="text-gray-600">For privacy enquiries: <a href="mailto:privacy@therapyconnect.app" className="text-teal-600 hover:underline">privacy@therapyconnect.app</a></p>
            <p className="text-gray-600 mt-2">You also have the right to complain to the ICO (UK): <a href="https://ico.org.uk" target="_blank" rel="noopener noreferrer" className="text-teal-600 hover:underline">ico.org.uk</a></p>
          </section>
        </div>
      </div>
    </main>
  )
}