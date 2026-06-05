'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts'

interface MoodEntry {
  date: string
  mood: number
  anxiety: number
  stress: number
  energy: number
  sleep: number
  notes: string
}

export default function MoodTrackerWithCharts({
  tool,
  user,
}: any) {
  const [entries, setEntries] = useState<MoodEntry[]>([])
  const [saved, setSaved] = useState(false)

  const [form, setForm] = useState<MoodEntry>({
    date: new Date().toISOString().split('T')[0],
    mood: 5,
    anxiety: 5,
    stress: 5,
    energy: 5,
    sleep: 8,
    notes: '',
  })

  useEffect(() => {
    const stored = localStorage.getItem(
      'therapyconnect-mood-tracker'
    )

    if (stored) {
      setEntries(JSON.parse(stored))
    }
  }, [])

  const saveEntry = () => {
    const updated = [...entries, form]

    setEntries(updated)

    localStorage.setItem(
      'therapyconnect-mood-tracker',
      JSON.stringify(updated)
    )

    setSaved(true)

    setTimeout(() => setSaved(false), 3000)

    setForm({
      date: new Date().toISOString().split('T')[0],
      mood: 5,
      anxiety: 5,
      stress: 5,
      energy: 5,
      sleep: 8,
      notes: '',
    })
  }

  const averages = useMemo(() => {
    if (!entries.length) {
      return {
        mood: 0,
        anxiety: 0,
        stress: 0,
        energy: 0,
        sleep: 0,
      }
    }

    return {
      mood:
        entries.reduce((a, b) => a + b.mood, 0) /
        entries.length,

      anxiety:
        entries.reduce((a, b) => a + b.anxiety, 0) /
        entries.length,

      stress:
        entries.reduce((a, b) => a + b.stress, 0) /
        entries.length,

      energy:
        entries.reduce((a, b) => a + b.energy, 0) /
        entries.length,

      sleep:
        entries.reduce((a, b) => a + b.sleep, 0) /
        entries.length,
    }
  }, [entries])

  return (
    <main className="min-h-screen bg-gradient-to-br from-emerald-50 to-blue-50">
      <nav className="bg-white shadow-sm px-8 py-4 flex justify-between items-center">
        <Link
          href="/tools"
          className="text-lg font-semibold text-emerald-700"
        >
          TherapyConnect
        </Link>

        <Link
          href="/tools"
          className="text-sm text-gray-500 hover:text-emerald-600"
        >
          ← All tools
        </Link>
      </nav>

      <div className="max-w-6xl mx-auto px-8 py-10">

        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">
            {tool?.name || 'Mood Tracker'}
          </h2>

          <p className="text-gray-500">
            Track mood, anxiety, stress, energy, and sleep
            over time.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">

          <div className="bg-white rounded-xl shadow-sm p-6">

            <h3 className="font-semibold text-gray-800 mb-5">
              New Entry
            </h3>

            <div className="space-y-5">

              <div>
                <label className="text-sm text-gray-700 block mb-2">
                  Date
                </label>

                <input
                  type="date"
                  value={form.date}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      date: e.target.value,
                    })
                  }
                  className="w-full border border-gray-200 rounded-lg p-3"
                />
              </div>

              {[
                ['Mood', 'mood'],
                ['Anxiety', 'anxiety'],
                ['Stress', 'stress'],
                ['Energy', 'energy'],
              ].map(([label, field]) => (
                <div key={field}>
                  <div className="flex justify-between mb-2">
                    <label className="text-sm text-gray-700">
                      {label}
                    </label>

                    <span className="text-sm font-medium">
                      {
                        form[
                          field as keyof MoodEntry
                        ] as number
                      }
                      /10
                    </span>
                  </div>

                  <input
                    type="range"
                    min="1"
                    max="10"
                    value={
                      form[
                        field as keyof MoodEntry
                      ] as number
                    }
                    onChange={(e) =>
                      setForm({
                        ...form,
                        [field]: Number(
                          e.target.value
                        ),
                      })
                    }
                    className="w-full"
                  />
                </div>
              ))}

              <div>
                <div className="flex justify-between mb-2">
                  <label className="text-sm text-gray-700">
                    Sleep (hours)
                  </label>

                  <span className="text-sm font-medium">
                    {form.sleep}
                  </span>
                </div>

                <input
                  type="range"
                  min="0"
                  max="12"
                  value={form.sleep}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      sleep: Number(
                        e.target.value
                      ),
                    })
                  }
                  className="w-full"
                />
              </div>

              <div>
                <label className="text-sm text-gray-700 block mb-2">
                  Notes
                </label>

                <textarea
                  rows={4}
                  value={form.notes}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      notes: e.target.value,
                    })
                  }
                  className="w-full border border-gray-200 rounded-lg p-3"
                  placeholder="Anything notable today?"
                />
              </div>

              <button
                onClick={saveEntry}
                className="w-full bg-emerald-600 text-white py-3 rounded-lg font-medium hover:bg-emerald-700 transition"
              >
                Save Entry
              </button>

              {saved && (
                <p className="text-sm text-green-600">
                  Entry saved successfully.
                </p>
              )}

            </div>
          </div>

          <div className="space-y-6">

            <div className="bg-white rounded-xl shadow-sm p-6">
              <h3 className="font-semibold text-gray-800 mb-4">
                Averages
              </h3>

              <div className="grid grid-cols-2 gap-4">

                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-500">
                    Mood
                  </p>
                  <p className="text-2xl font-bold text-emerald-600">
                    {averages.mood.toFixed(1)}
                  </p>
                </div>

                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-500">
                    Anxiety
                  </p>
                  <p className="text-2xl font-bold text-red-500">
                    {averages.anxiety.toFixed(1)}
                  </p>
                </div>

                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-500">
                    Stress
                  </p>
                  <p className="text-2xl font-bold text-orange-500">
                    {averages.stress.toFixed(1)}
                  </p>
                </div>

                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-500">
                    Energy
                  </p>
                  <p className="text-2xl font-bold text-blue-500">
                    {averages.energy.toFixed(1)}
                  </p>
                </div>

              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6">

              <h3 className="font-semibold text-gray-800 mb-4">
                Trends
              </h3>

              <div className="h-96">

                <ResponsiveContainer
                  width="100%"
                  height="100%"
                >
                  <LineChart data={entries}>
                    <CartesianGrid strokeDasharray="3 3" />

                    <XAxis dataKey="date" />

                    <YAxis />

                    <Tooltip />

                    <Legend />

                    <Line
                      type="monotone"
                      dataKey="mood"
                    />

                    <Line
                      type="monotone"
                      dataKey="anxiety"
                    />

                    <Line
                      type="monotone"
                      dataKey="stress"
                    />

                    <Line
                      type="monotone"
                      dataKey="energy"
                    />
                  </LineChart>
                </ResponsiveContainer>

              </div>

            </div>

          </div>

        </div>

        {entries.length > 0 && (
          <div className="mt-8 bg-white rounded-xl shadow-sm p-6">

            <h3 className="font-semibold text-gray-800 mb-4">
              Recent Entries
            </h3>

            <div className="space-y-3">

              {entries
                .slice()
                .reverse()
                .slice(0, 10)
                .map((entry, index) => (
                  <div
                    key={index}
                    className="border border-gray-100 rounded-lg p-4"
                  >
                    <div className="flex justify-between mb-2">
                      <strong>{entry.date}</strong>

                      <span>
                        Mood: {entry.mood}/10
                      </span>
                    </div>

                    {entry.notes && (
                      <p className="text-sm text-gray-600">
                        {entry.notes}
                      </p>
                    )}
                  </div>
                ))}

            </div>

          </div>
        )}

        <div className="mt-8 flex gap-3">

          {!user && (
            <Link
              href="/signup"
              className="flex-1 bg-emerald-600 text-white py-3 rounded-lg text-center font-medium hover:bg-emerald-700 transition"
            >
              Save progress — sign up free
            </Link>
          )}

          {user && (
            <Link
              href="/dashboard"
              className="flex-1 bg-emerald-600 text-white py-3 rounded-lg text-center font-medium hover:bg-emerald-700 transition"
            >
              Back to dashboard
            </Link>
          )}

        </div>

      </div>
    </main>
  )
}