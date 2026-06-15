import Link from 'next/link'

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-teal-50 to-blue-50">
      <nav className="flex justify-between items-center px-8 py-5 bg-white shadow-sm">
        <h1 className="text-xl font-semibold text-teal-700">TherapyConnect</h1>
        <div className="flex gap-4 items-center flex-wrap">
          <Link href="/tools" className="text-sm text-gray-600 hover:text-teal-600 transition font-medium">
            Test your wellbeing
          </Link>
          <Link href="/mindfulness" className="text-sm text-gray-600 hover:text-teal-600 transition font-medium">
            🎵 Mindfulness
          </Link>
          <Link href="/videos" className="text-sm text-gray-600 hover:text-teal-600 transition font-medium">
            🎬 Videos
          </Link>
          <Link href="/articles" className="text-sm text-gray-600 hover:text-teal-600 transition font-medium">
            Articles
          </Link>
          <Link href="/login" className="text-sm px-4 py-2 text-gray-600 hover:text-teal-700 transition">Log in</Link>
          <Link href="/pay-forward" className="text-sm text-gray-600 hover:text-teal-600 transition">
            Pay Forward
          </Link>
          <Link href="/signup" className="px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition text-sm font-medium">
            Get started
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <div className="max-w-4xl mx-auto px-8 py-20 text-center">
        <h2 className="text-5xl font-bold text-gray-800 mb-6">
          Therapy that fits<br />your life
        </h2>
        <p className="text-xl text-gray-500 mb-10 max-w-2xl mx-auto">
          Book sessions, connect with licensed therapists, and manage your mental health journey — all in one place.
        </p>
        <div className="flex gap-4 justify-center flex-wrap">
          <Link href="/signup?role=client"
            className="px-8 py-4 bg-teal-600 text-white rounded-xl text-lg font-medium hover:bg-teal-700 transition shadow-md">
            Find a therapist
          </Link>
          <Link href="/signup?role=therapist"
            className="px-8 py-4 border-2 border-teal-600 text-teal-600 rounded-xl text-lg font-medium hover:bg-teal-50 transition">
            Join as therapist
          </Link>
        </div>
      </div>

      {/* Free resources — prominent centred section */}
      <div className="max-w-5xl mx-auto px-8 pb-16">
        <div className="text-center mb-10">
          <span className="inline-block bg-teal-100 text-teal-700 text-xs font-semibold px-4 py-1.5 rounded-full uppercase tracking-wide mb-4">
            Free — no account needed
          </span>
          <h2 className="text-3xl font-bold text-gray-800 mb-3">
            Start your wellbeing journey today
          </h2>
          <p className="text-gray-500 max-w-xl mx-auto">
            Explore our free tools, guided meditations, videos, and articles — open to everyone, right now.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-16">
          {/* Wellbeing tools card */}
          <Link href="/tools"
            className="group bg-white rounded-2xl p-8 shadow-sm hover:shadow-lg transition border-2 border-transparent hover:border-teal-300 flex flex-col">
            <div className="w-14 h-14 bg-teal-50 rounded-2xl flex items-center justify-center text-3xl mb-5 group-hover:bg-teal-100 transition">
              🧠
            </div>
            <h3 className="text-2xl font-bold text-gray-800 mb-3 group-hover:text-teal-600 transition">
              Test your wellbeing
            </h3>
            <p className="text-gray-500 mb-6 flex-1">
              Clinically validated assessments including PHQ-9, GAD-7, personality tests, and CBT exercises.
              Used by therapists worldwide — now free for you.
            </p>
            <div className="flex items-center gap-2">
              <span className="text-teal-600 font-semibold text-sm">Explore assessments</span>
              <span className="text-teal-600 group-hover:translate-x-1 transition-transform inline-block">→</span>
            </div>
          </Link>

          {/* Mindfulness card */}
          <Link href="/mindfulness"
            className="group rounded-2xl p-8 shadow-sm hover:shadow-lg transition border-2 border-transparent hover:border-teal-300 flex flex-col"
            style={{ background: 'linear-gradient(135deg, #1a2d3a 0%, #0f1923 100%)' }}>
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl mb-5"
              style={{ background: 'rgba(126,206,196,0.15)' }}>
              🎵
            </div>
            <h3 className="text-2xl font-bold mb-3 group-hover:text-teal-300 transition" style={{ color: 'white' }}>
              Mindfulness & meditation
            </h3>
            <p className="mb-6 flex-1 text-sm" style={{ color: 'rgba(255,255,255,0.55)' }}>
              Guided meditations, breathing exercises, and calming audio — curated by our therapists.
              Listen at any speed, on repeat, anytime.
            </p>
            <div className="flex items-center gap-2">
              <span className="font-semibold text-sm" style={{ color: '#7ecec4' }}>Listen now</span>
              <span className="group-hover:translate-x-1 transition-transform inline-block" style={{ color: '#7ecec4' }}>→</span>
            </div>
          </Link>

          {/* Videos card */}
          <Link href="/videos"
            className="group bg-white rounded-2xl p-8 shadow-sm hover:shadow-lg transition border-2 border-transparent hover:border-teal-300 flex flex-col">
            <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center text-3xl mb-5 group-hover:bg-blue-100 transition">
              🎬
            </div>
            <h3 className="text-2xl font-bold text-gray-800 mb-3 group-hover:text-teal-600 transition">
              Videos for your wellbeing
            </h3>
            <p className="text-gray-500 mb-6 flex-1">
              Exercise guides, therapist talks, and motivational content — curated to support your mental and physical health.
            </p>
            <div className="flex items-center gap-2">
              <span className="text-teal-600 font-semibold text-sm">Watch now</span>
              <span className="text-teal-600 group-hover:translate-x-1 transition-transform inline-block">→</span>
            </div>
          </Link>

          {/* Articles card */}
          <Link href="/articles"
            className="group bg-white rounded-2xl p-8 shadow-sm hover:shadow-lg transition border-2 border-transparent hover:border-teal-300 flex flex-col">
            <div className="w-14 h-14 bg-amber-50 rounded-2xl flex items-center justify-center text-3xl mb-5 group-hover:bg-amber-100 transition">
              📖
            </div>
            <h3 className="text-2xl font-bold text-gray-800 mb-3 group-hover:text-teal-600 transition">
              Articles & insights
            </h3>
            <p className="text-gray-500 mb-6 flex-1">
              Guides, perspectives, and expert insights on mental health, therapy, and everyday wellbeing — written by our team.
            </p>
            <div className="flex items-center gap-2">
              <span className="text-teal-600 font-semibold text-sm">Read articles</span>
              <span className="text-teal-600 group-hover:translate-x-1 transition-transform inline-block">→</span>
            </div>
          </Link>
        </div>
      </div>

      {/* Platform features */}
      <div className="max-w-5xl mx-auto px-8 pb-24 grid grid-cols-1 md:grid-cols-3 gap-8">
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
