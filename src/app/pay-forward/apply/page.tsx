'use client'
import { useState } from 'react'
import Link from 'next/link'

export default function ApplyForGrant() {
  const [form, setForm] = useState({
    name: '', email: '', reason: '', sessionCount: '4', therapistName: '',
  })
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    // Send to admin email — simple mailto for now
    const subject = encodeURIComponent('Pay Forward Grant Application')
    const body = encodeURIComponent(
      `Name: ${form.name}\nEmail: ${form.email}\nTherapist: ${form.therapistName}\nSessions requested: ${form.sessionCount}\n\nReason:\n${form.reason}`
    )
    window.location.href = `mailto:support@therapyconnect.app?subject=${subject}&body=${body}`
    setSubmitted(true)
  }

  if (submitted) {
    return (
      <main className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="bg-white rounded-2xl p-10 max-w-md w-full text-center shadow-sm">
          <div className="text-4xl mb-4">📧</div>
          <h2 className="text-xl font-bold text-gray-800 mb-2">Application sent</h2>
          <p className="text-gray-500 mb-4">
            Thank you for applying. We'll review your application and get back to you within 5 business days.
          </p>
          <Link href="/" className="text-teal-600 hover:underline text-sm">Back to home</Link>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm px-8 py-4 flex justify-between items-center">
        <Link href="/" className="text-lg font-semibold text-teal-700">TherapyConnect</Link>
        <Link href="/pay-forward" className="text-sm text-gray-500 hover:text-teal-600">← Pay Forward</Link>
      </nav>
      <div className="max-w-lg mx-auto px-8 py-10">
        <h1 className="text-2xl font-bold text-gray-800 mb-2">Apply for a grant</h1>
        <p className="text-gray-500 mb-6">
          If you cannot afford therapy, you may be eligible for a pay-forward grant.
          Applications are reviewed confidentially.
        </p>
        <form onSubmit={handleSubmit} className="bg-white rounded-xl p-6 shadow-sm space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Your name</label>
            <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              required className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email address</label>
            <input type="email" value={form.email}
              onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
              required className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Therapist name (if you have one in mind)
            </label>
            <input value={form.therapistName}
              onChange={e => setForm(f => ({ ...f, therapistName: e.target.value }))}
              placeholder="Optional"
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              How many sessions are you requesting support for?
            </label>
            <select value={form.sessionCount}
              onChange={e => setForm(f => ({ ...f, sessionCount: e.target.value }))}
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500">
              <option value="2">2 sessions</option>
              <option value="4">4 sessions</option>
              <option value="6">6 sessions</option>
              <option value="8">8 sessions</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Please tell us briefly why you need support
            </label>
            <p className="text-xs text-gray-400 mb-2">
              This is kept confidential. You don't need to share more than you're comfortable with.
            </p>
            <textarea value={form.reason}
              onChange={e => setForm(f => ({ ...f, reason: e.target.value }))}
              rows={4} required
              placeholder="e.g. I am currently unemployed and struggling financially but need support for anxiety..."
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
          </div>
          <button type="submit"
            className="w-full bg-teal-600 text-white py-3 rounded-lg font-medium hover:bg-teal-700 transition">
            Submit application
          </button>
          <p className="text-xs text-gray-400 text-center">
            Applications are reviewed within 5 business days. All information is kept strictly confidential.
          </p>
        </form>
      </div>
    </main>
  )
}