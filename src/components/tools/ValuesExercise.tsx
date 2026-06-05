'use client'

import { useState } from 'react'
import Link from 'next/link'

const values = [
  'Family',
  'Relationships',
  'Health',
  'Career',
  'Education & Learning',
  'Creativity',
  'Community',
  'Spirituality',
  'Adventure',
  'Personal Growth',
  'Financial Security',
  'Helping Others',
]

export default function ValuesClarificationExercise({
  tool,
  user,
}: any) {
  const [submitted, setSubmitted] = useState(false)

  const [scores, setScores] = useState<
    Record<
      string,
      {
        importance: number
        alignment: number
      }
    >
  >({})

  const updateScore = (
    value: string,
    field: 'importance' | 'alignment',
    score: number
  ) => {
    setScores(prev => ({
      ...prev,
      [value]: {
        importance:
          prev[value]?.importance ?? 5,
        alignment:
          prev[value]?.alignment ?? 5,
        [field]: score,
      },
    }))
  }

  const completed =
    values.filter(
      value =>
        scores[value]?.importance &&
        scores[value]?.alignment
    ).length === values.length

  const topGaps = values
    .map(value => ({
      value,
      gap:
        (scores[value]?.importance ?? 0) -
        (scores[value]?.alignment ?? 0),
    }))
    .sort((a, b) => b.gap - a.gap)
    .slice(0, 3)

  if (submitted) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-violet-50 to-indigo-50">
        <nav className="bg-white shadow-sm px-8 py-4 flex justify-between items-center">
          <Link
            href="/tools"
            className="text-lg font-semibold text-violet-700"
          >
            TherapyConnect
          </Link>

          <Link
            href="/tools"
            className="text-sm text-gray-500 hover:text-violet-600"
          >
            ← All tools
          </Link>
        </nav>

        <div className="max-w-4xl mx-auto px-8 py-10">

          <h2 className="text-2xl font-bold text-gray-800 mb-2">
            Your Values Profile
          </h2>

          <p className="text-gray-500 mb-8">
            Review how closely your current life aligns
            with what matters most to you.
          </p>

          <div className="space-y-4 mb-8">

            {values.map(value => {
              const importance =
                scores[value]?.importance || 0

              const alignment =
                scores[value]?.alignment || 0

              const gap =
                importance - alignment

              return (
                <div
                  key={value}
                  className="bg-white rounded-xl p-5 shadow-sm"
                >
                  <div className="flex justify-between mb-3">
                    <h3 className="font-semibold text-gray-800">
                      {value}
                    </h3>

                    <span
                      className={`font-medium ${
                        gap >= 3
                          ? 'text-red-500'
                          : gap >= 1
                          ? 'text-amber-500'
                          : 'text-green-600'
                      }`}
                    >
                      Gap: {gap}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-4">

                    <div>
                      <p className="text-xs text-gray-500 mb-1">
                        Importance
                      </p>

                      <p className="text-xl font-bold text-violet-600">
                        {importance}/10
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-500 mb-1">
                        Current Alignment
                      </p>

                      <p className="text-xl font-bold text-indigo-600">
                        {alignment}/10
                      </p>
                    </div>

                  </div>
                </div>
              )
            })}

          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm mb-6">

            <h3 className="font-semibold text-gray-800 mb-3">
              Areas for Growth
            </h3>

            <ul className="space-y-3">

              {topGaps.map(item => (
                <li
                  key={item.value}
                  className="text-sm text-gray-600"
                >
                  <strong>{item.value}</strong>
                  {' '}has one of your largest
                  value-alignment gaps.
                </li>
              ))}

            </ul>

          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm">

            <h3 className="font-semibold text-gray-800 mb-3">
              Reflection
            </h3>

            <p className="text-sm text-gray-600">
              Values clarification helps identify
              what is truly important to you and
              highlights areas where you may wish
              to invest more time, energy, or
              attention.
            </p>

          </div>

          <div className="flex gap-3 mt-8">

            <button
              onClick={() => {
                setSubmitted(false)
                setScores({})
              }}
              className="flex-1 border border-gray-200 py-3 rounded-lg text-sm hover:bg-gray-50 transition"
            >
              Reassess Values
            </button>

            {!user && (
              <Link
                href="/signup"
                className="flex-1 bg-violet-600 text-white py-3 rounded-lg text-center font-medium hover:bg-violet-700 transition"
              >
                Save results — sign up free
              </Link>
            )}

            {user && (
              <Link
                href="/dashboard"
                className="flex-1 bg-violet-600 text-white py-3 rounded-lg text-center font-medium hover:bg-violet-700 transition"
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
    <main className="min-h-screen bg-gradient-to-br from-violet-50 to-indigo-50">
      <nav className="bg-white shadow-sm px-8 py-4 flex justify-between items-center">
        <Link
          href="/tools"
          className="text-lg font-semibold text-violet-700"
        >
          TherapyConnect
        </Link>

        <Link
          href="/tools"
          className="text-sm text-gray-500 hover:text-violet-600"
        >
          ← All tools
        </Link>
      </nav>

      <div className="max-w-4xl mx-auto px-8 py-10">

        <h2 className="text-2xl font-bold text-gray-800 mb-2">
          {tool?.name || 'Values Clarification Exercise'}
        </h2>

        <p className="text-gray-500 mb-8">
          Rate how important each value is to you and
          how closely your current life reflects it.
        </p>

        <div className="space-y-6">

          {values.map(value => (
            <div
              key={value}
              className="bg-white rounded-xl p-5 shadow-sm"
            >
              <h3 className="font-semibold text-gray-800 mb-5">
                {value}
              </h3>

              <div className="mb-5">

                <div className="flex justify-between mb-2">
                  <label className="text-sm text-gray-600">
                    Importance
                  </label>

                  <span className="text-sm font-medium">
                    {scores[value]?.importance ?? 5}/10
                  </span>
                </div>

                <input
                  type="range"
                  min="1"
                  max="10"
                  value={
                    scores[value]?.importance ?? 5
                  }
                  onChange={(e) =>
                    updateScore(
                      value,
                      'importance',
                      Number(e.target.value)
                    )
                  }
                  className="w-full"
                />

              </div>

              <div>

                <div className="flex justify-between mb-2">
                  <label className="text-sm text-gray-600">
                    Current Alignment
                  </label>

                  <span className="text-sm font-medium">
                    {scores[value]?.alignment ?? 5}/10
                  </span>
                </div>

                <input
                  type="range"
                  min="1"
                  max="10"
                  value={
                    scores[value]?.alignment ?? 5
                  }
                  onChange={(e) =>
                    updateScore(
                      value,
                      'alignment',
                      Number(e.target.value)
                    )
                  }
                  className="w-full"
                />

              </div>

            </div>
          ))}

        </div>

        <button
          onClick={() => setSubmitted(true)}
          disabled={!completed}
          className="w-full mt-8 bg-violet-600 text-white py-3 rounded-lg font-medium hover:bg-violet-700 transition disabled:opacity-50"
        >
          See My Results
        </button>

      </div>
    </main>
  )
}