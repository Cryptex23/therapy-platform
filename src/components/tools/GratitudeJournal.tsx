'use client'

import { useState } from 'react'
import Link from 'next/link'

export default function GratitudeJournal({
  tool,
  user,
}: any) {
  const [submitted, setSubmitted] = useState(false)

  const [entry, setEntry] = useState({
    gratitude1: '',
    gratitude2: '',
    gratitude3: '',
    positiveMoment: '',
    appreciation: '',
    tomorrowFocus: '',
  })

  const updateField = (
    field: string,
    value: string
  ) => {
    setEntry(prev => ({
      ...prev,
      [field]: value,
    }))
  }

  if (submitted) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-amber-50 to-yellow-50">
        <nav className="bg-white shadow-sm px-8 py-4 flex justify-between items-center">
          <Link
            href="/tools"
            className="text-lg font-semibold text-amber-700"
          >
            TherapyConnect
          </Link>

          <Link
            href="/tools"
            className="text-sm text-gray-500 hover:text-amber-600"
          >
            ← All tools
          </Link>
        </nav>

        <div className="max-w-3xl mx-auto px-8 py-10">

          <h2 className="text-2xl font-bold text-gray-800 mb-2">
            Gratitude Reflection Complete
          </h2>

          <p className="text-gray-500 mb-8">
            Take a moment to reflect on today's positive experiences.
          </p>

          <div className="space-y-5">

            <div className="bg-white rounded-xl p-5 shadow-sm">
              <h3 className="font-semibold text-gray-800 mb-3">
                Three Things I'm Grateful For
              </h3>

              <ol className="list-decimal pl-5 space-y-2 text-sm text-gray-600">
                <li>{entry.gratitude1}</li>
                <li>{entry.gratitude2}</li>
                <li>{entry.gratitude3}</li>
              </ol>
            </div>

            <div className="bg-white rounded-xl p-5 shadow-sm">
              <h3 className="font-semibold text-gray-800 mb-2">
                Positive Moment of the Day
              </h3>

              <p className="text-sm text-gray-600">
                {entry.positiveMoment}
              </p>
            </div>

            <div className="bg-white rounded-xl p-5 shadow-sm">
              <h3 className="font-semibold text-gray-800 mb-2">
                Someone I Appreciate
              </h3>

              <p className="text-sm text-gray-600">
                {entry.appreciation}
              </p>
            </div>

            <div className="bg-white rounded-xl p-5 shadow-sm border-l-4 border-amber-500">
              <h3 className="font-semibold text-gray-800 mb-2">
                Tomorrow's Focus
              </h3>

              <p className="text-sm text-gray-600">
                {entry.tomorrowFocus}
              </p>
            </div>

          </div>

          <div className="bg-white rounded-xl p-5 shadow-sm mt-6">
            <h3 className="font-semibold text-gray-800 mb-3">
              Reflection
            </h3>

            <p className="text-sm text-gray-600">
              Practising gratitude regularly can help shift attention
              toward positive experiences, relationships, strengths,
              and opportunities that might otherwise be overlooked.
            </p>
          </div>

          <div className="flex gap-3 mt-8">

            <button
              onClick={() => {
                setSubmitted(false)
                setEntry({
                  gratitude1: '',
                  gratitude2: '',
                  gratitude3: '',
                  positiveMoment: '',
                  appreciation: '',
                  tomorrowFocus: '',
                })
              }}
              className="flex-1 border border-gray-200 py-3 rounded-lg text-sm hover:bg-gray-50 transition"
            >
              New Entry
            </button>

            {!user && (
              <Link
                href="/signup"
                className="flex-1 bg-amber-600 text-white py-3 rounded-lg text-center font-medium hover:bg-amber-700 transition"
              >
                Save journal — sign up free
              </Link>
            )}

            {user && (
              <Link
                href="/dashboard"
                className="flex-1 bg-amber-600 text-white py-3 rounded-lg text-center font-medium hover:bg-amber-700 transition"
              >
                Back to dashboard
              </Link>
            )}

          </div>

        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-amber-50 to-yellow-50">
      <nav className="bg-white shadow-sm px-8 py-4 flex justify-between items-center">
        <Link
          href="/tools"
          className="text-lg font-semibold text-amber-700"
        >
          TherapyConnect
        </Link>

        <Link
          href="/tools"
          className="text-sm text-gray-500 hover:text-amber-600"
        >
          ← All tools
        </Link>
      </nav>

      <div className="max-w-3xl mx-auto px-8 py-10">

        <h2 className="text-2xl font-bold text-gray-800 mb-2">
          {tool?.name || 'Gratitude Journal'}
        </h2>

        <p className="text-gray-500 mb-8">
          Reflect on positive experiences, relationships, and intentions.
        </p>

        <div className="space-y-6">

          <div className="bg-white rounded-xl p-5 shadow-sm">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              1. Something I'm grateful for today
            </label>

            <textarea
              rows={3}
              value={entry.gratitude1}
              onChange={(e) =>
                updateField('gratitude1', e.target.value)
              }
              className="w-full border border-gray-200 rounded-lg p-3"
            />
          </div>

          <div className="bg-white rounded-xl p-5 shadow-sm">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              2. Another thing I'm grateful for
            </label>

            <textarea
              rows={3}
              value={entry.gratitude2}
              onChange={(e) =>
                updateField('gratitude2', e.target.value)
              }
              className="w-full border border-gray-200 rounded-lg p-3"
            />
          </div>

          <div className="bg-white rounded-xl p-5 shadow-sm">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              3. A third thing I'm grateful for
            </label>

            <textarea
              rows={3}
              value={entry.gratitude3}
              onChange={(e) =>
                updateField('gratitude3', e.target.value)
              }
              className="w-full border border-gray-200 rounded-lg p-3"
            />
          </div>

          <div className="bg-white rounded-xl p-5 shadow-sm">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Positive Moment of the Day
            </label>

            <textarea
              rows={4}
              value={entry.positiveMoment}
              onChange={(e) =>
                updateField('positiveMoment', e.target.value)
              }
              className="w-full border border-gray-200 rounded-lg p-3"
            />
          </div>

          <div className="bg-white rounded-xl p-5 shadow-sm">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Someone I Appreciate and Why
            </label>

            <textarea
              rows={4}
              value={entry.appreciation}
              onChange={(e) =>
                updateField('appreciation', e.target.value)
              }
              className="w-full border border-gray-200 rounded-lg p-3"
            />
          </div>

          <div className="bg-white rounded-xl p-5 shadow-sm">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              One Positive Intention for Tomorrow
            </label>

            <textarea
              rows={4}
              value={entry.tomorrowFocus}
              onChange={(e) =>
                updateField('tomorrowFocus', e.target.value)
              }
              className="w-full border border-gray-200 rounded-lg p-3"
            />
          </div>

        </div>

        <button
          onClick={() => setSubmitted(true)}
          disabled={
            !entry.gratitude1 ||
            !entry.gratitude2 ||
            !entry.gratitude3
          }
          className="w-full mt-8 bg-amber-600 text-white py-3 rounded-lg font-medium hover:bg-amber-700 transition disabled:opacity-50"
        >
          Complete Reflection
        </button>

      </div>
    </main>
  )
}