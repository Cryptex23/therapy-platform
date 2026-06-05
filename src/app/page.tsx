import Link from 'next/link'

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-teal-50 to-blue-50">
      <nav className="flex justify-between items-center px-8 py-5 bg-white shadow-sm">
        <h1 className="text-xl font-semibold text-teal-700">TherapyConnect</h1>
        <div className="flex gap-4">
          <Link href="/login" className="px-4 py-2 text-gray-600 hover:text-teal-700 transition">Log in</Link>
          <Link href="/pay-forward" className="text-sm text-gray-600 hover:text-teal-600 transition">
            Pay Forward
          </Link>    
          
          <Link href="/signup" className="px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition">Get started</Link>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-8 py-24 text-center">
        <h2 className="text-5xl font-bold text-gray-800 mb-6">
          Therapy that fits<br />your life
        </h2>
        <p className="text-xl text-gray-500 mb-10 max-w-2xl mx-auto">
          Book sessions, connect with licensed therapists, and manage your mental health journey — all in one place.
        </p>
        <div className="flex gap-4 justify-center">
          <Link href="/signup?role=client" className="px-8 py-4 bg-teal-600 text-white rounded-xl text-lg font-medium hover:bg-teal-700 transition">
            Find a therapist
          </Link>
          <Link href="/signup?role=therapist" className="px-8 py-4 border-2 border-teal-600 text-teal-600 rounded-xl text-lg font-medium hover:bg-teal-50 transition">
            Join as therapist
          </Link>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-8 pb-24 grid grid-cols-3 gap-8">
        {[
          { title: 'Book instantly', desc: 'See real-time availability and book sessions in seconds.' },
          { title: 'Secure notes', desc: 'Your notes and session history are private and encrypted.' },
          { title: 'Easy payments', desc: 'Pay securely online. Therapists get paid automatically.' },
        ].map(f => (
          <div key={f.title} className="bg-white rounded-2xl p-6 shadow-sm">
            <h3 className="font-semibold text-gray-800 mb-2">{f.title}</h3>
            <p className="text-gray-500 text-sm">{f.desc}</p>
          </div>
        ))}
      </div>
    </main>
  )
}