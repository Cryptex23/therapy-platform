'use client'

import { useState } from 'react'
import Link from 'next/link'

export default function ThoughtDiary({
  tool,
  user,
}: any) {
  const [submitted, setSubmitted] = useState(false)

  const [entry, setEntry] = useState({
    situation: '',
    emotions: '',
    intensityBefore: '',
    automaticThought: '',
    evidenceFor: '',
    evidenceAgainst: '',
    balancedThought: '',
    intensityAfter: '',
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
      <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50">
        <nav className="bg-white shadow-sm px-8 py-4 flex justify-between items-center">
          <Link
            href="/tools"
            className="text-lg font-semibold text-blue-700"
          >
            TherapyConnect
          </Link>

          <Link
            href="/tools"
            className="text-sm text-gray-500 hover:text-blue-600"
          >
            ← All tools
          </Link>
        </nav>

        <div className="max-w-3xl mx-auto px-8 py-10">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">
            Thought Diary Complete
          </h2>

          <p className="text-gray-500 mb-8">
            Review your balanced perspective below.
          </p>

          <div className="space-y-5">

            <div className="bg-white rounded-xl p-5 shadow-sm">
              <h3 className="font-semibold text-gray-800 mb-2">
                Situation
              </h3>
              <p className="text-sm text-gray-600">
                {entry.situation}
              </p>
            </div>

            <div className="bg-white rounded-xl p-5 shadow-sm">
              <h3 className="font-semibold text-gray-800 mb-2">
                Emotions
              </h3>
              <p className="text-sm text-gray-600">
                {entry.emotions}
              </p>
            </div>

            <div className="bg-white rounded-xl p-5 shadow-sm">
              <h3 className="font-semibold text-gray-800 mb-2">
                Automatic Thought
              </h3>
              <p className="text-sm text-gray-600">
                {entry.automaticThought}
              </p>
            </div>

            <div className="bg-white rounded-xl p-5 shadow-sm">
              <h3 className="font-semibold text-gray-800 mb-2">
                Evidence Supporting the Thought
              </h3>
              <p className="text-sm text-gray-600">
                {entry.evidenceFor}
              </p>
            </div>

            <div className="bg-white rounded-xl p-5 shadow-sm">
              <h3 className="font-semibold text-gray-800 mb-2">
                Evidence Against the Thought
              </h3>
              <p className="text-sm text-gray-600">
                {entry.evidenceAgainst}
              </p>
            </div>

            <div className="bg-white rounded-xl p-5 shadow-sm border-l-4 border-blue-500">
              <h3 className="font-semibold text-gray-800 mb-2">
                Balanced Alternative Thought
              </h3>
              <p className="text-sm text-gray-600">
                {entry.balancedThought}
              </p>
            </div>

            <div className="bg-white rounded-xl p-5 shadow-sm">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="font-medium text-gray-700 mb-1">
                    Emotion Intensity Before
                  </h4>
                  <p className="text-xl font-bold text-red-500">
                    {entry.intensityBefore}%
                  </p>
                </div>

                <div>
                  <h4 className="font-medium text-gray-700 mb-1">
                    Emotion Intensity After
                  </h4>
                  <p className="text-xl font-bold text-green-500">
                    {entry.intensityAfter}%
                  </p>
                </div>
              </div>
            </div>

          </div>

          <div className="flex gap-3 mt-8">
            <button
              onClick={() => {
                setSubmitted(false)
                setEntry({
                  situation: '',
                  emotions: '',
                  intensityBefore: '',
                  automaticThought: '',
                  evidenceFor: '',
                  evidenceAgainst: '',
                  balancedThought: '',
                  intensityAfter: '',
                })
              }}
              className="flex-1 border border-gray-200 py-3 rounded-lg text-sm hover:bg-gray-50 transition"
            >
              New Thought Record
            </button>

            {!user && (
              <Link
                href="/signup"
                className="flex-1 bg-blue-600 text-white py-3 rounded-lg text-sm font-medium hover:bg-blue-700 transition text-center"
              >
                Save entries — sign up free
              </Link>
            )}

            {user && (
              <Link
                href="/dashboard"
                className="flex-1 bg-blue-600 text-white py-3 rounded-lg text-sm font-medium hover:bg-blue-700 transition text-center"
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
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50">
      <nav className="bg-white shadow-sm px-8 py-4 flex justify-between items-center">
        <Link
          href="/tools"
          className="text-lg font-semibold text-blue-700"
        >
          TherapyConnect
        </Link>

        <Link
          href="/tools"
          className="text-sm text-gray-500 hover:text-blue-600"
        >
          ← All tools
        </Link>
      </nav>

      <div className="max-w-3xl mx-auto px-8 py-10">

        <h2 className="text-2xl font-bold text-gray-800 mb-2">
          {tool?.name || 'CBT Thought Diary'}
        </h2>

        <p className="text-gray-500 mb-8">
          Identify automatic thoughts and develop a more balanced perspective.
        </p>

        <div className="space-y-6">

          <div className="bg-white rounded-xl p-5 shadow-sm">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Situation
            </label>

            <textarea
              rows={4}
              value={entry.situation}
              onChange={(e) =>
                updateField('situation', e.target.value)
              }
              placeholder="Describe what happened..."
              className="w-full border border-gray-200 rounded-lg p-3 text-sm"
            />
          </div>

          <div className="bg-white rounded-xl p-5 shadow-sm">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Emotions Experienced
            </label>

            <textarea
              rows={3}
              value={entry.emotions}
              onChange={(e) =>
                updateField('emotions', e.target.value)
              }
              placeholder="What emotions did you feel?"
              className="w-full border border-gray-200 rounded-lg p-3 text-sm"
            />
          </div>

          <div className="bg-white rounded-xl p-5 shadow-sm">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Emotion Intensity Before (%)
            </label>

            <input
              type="number"
              min="0"
              max="100"
              value={entry.intensityBefore}
              onChange={(e) =>
                updateField('intensityBefore', e.target.value)
              }
              className="w-full border border-gray-200 rounded-lg p-3 text-sm"
            />
          </div>

          <div className="bg-white rounded-xl p-5 shadow-sm">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Automatic Thought
            </label>

            <textarea
              rows={4}
              value={entry.automaticThought}
              onChange={(e) =>
                updateField('automaticThought', e.target.value)
              }
              placeholder="What went through your mind?"
              className="w-full border border-gray-200 rounded-lg p-3 text-sm"
            />
          </div>

          <div className="bg-white rounded-xl p-5 shadow-sm">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Evidence Supporting the Thought
            </label>

            <textarea
              rows={4}
              value={entry.evidenceFor}
              onChange={(e) =>
                updateField('evidenceFor', e.target.value)
              }
              className="w-full border border-gray-200 rounded-lg p-3 text-sm"
            />
          </div>

          <div className="bg-white rounded-xl p-5 shadow-sm">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Evidence Against the Thought
            </label>

            <textarea
              rows={4}
              value={entry.evidenceAgainst}
              onChange={(e) =>
                updateField('evidenceAgainst', e.target.value)
              }
              className="w-full border border-gray-200 rounded-lg p-3 text-sm"
            />
          </div>

          <div className="bg-white rounded-xl p-5 shadow-sm">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Balanced Alternative Thought
            </label>

            <textarea
              rows={4}
              value={entry.balancedThought}
              onChange={(e) =>
                updateField('balancedThought', e.target.value)
              }
              className="w-full border border-gray-200 rounded-lg p-3 text-sm"
            />
          </div>

          <div className="bg-white rounded-xl p-5 shadow-sm">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Emotion Intensity After (%)
            </label>

            <input
              type="number"
              min="0"
              max="100"
              value={entry.intensityAfter}
              onChange={(e) =>
                updateField('intensityAfter', e.target.value)
              }
              className="w-full border border-gray-200 rounded-lg p-3 text-sm"
            />
          </div>

        </div>

        <button
          onClick={() => setSubmitted(true)}
          className="w-full mt-8 bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition"
        >
          Complete Thought Record
        </button>

      </div>
    </main>
  )
}