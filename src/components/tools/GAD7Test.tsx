'use client'
import { useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'

const questions = [
  'Feeling nervous, anxious, or on edge',
  'Not being able to stop or control worrying',
  'Worrying too much about different things',
  'Trouble relaxing',
  'Being so restless that it is hard to sit still',
  'Becoming easily annoyed or irritable',
  'Feeling afraid, as if something awful might happen',
]

const options = [
  { label: 'Not at all', value: 0 },
  { label: 'Several days', value: 1 },
  { label: 'More than half the days', value: 2 },
  { label: 'Nearly every day', value: 3 },
]

function getInterpretation(score: number) {
  if (score <= 4) return { label: 'Minimal anxiety', color: 'text-green-600', bg: 'bg-green-50 border-green-200', advice: 'Your score suggests minimal anxiety symptoms. Continue monitoring and reach out if symptoms worsen.' }
  if (score <= 9) return { label: 'Mild anxiety', color: 'text-amber-600', bg: 'bg-amber-50 border-amber-200', advice: 'Your score suggests mild anxiety. Consider speaking with a GP or therapist if these symptoms persist or affect daily life.' }
  if (score <= 14) return { label: 'Moderate anxiety', color: 'text-orange-600', bg: 'bg-orange-50 border-orange-200', advice: 'Your score suggests moderate anxiety. We recommend speaking with a healthcare professional or therapist. Treatment is effective.' }
  return { label: 'Severe anxiety', color: 'text-red-600', bg: 'bg-red-50 border-red-200', advice: 'Your score indicates severe anxiety. Please speak with a GP or mental health professional as soon as possible.' }
}

export default function GAD7Test({ tool, user, profile }: any) {
  const [answers, setAnswers] = useState<number[]>(new Array(7).fill(-1))
  const [result, setResult] = useState<number | null>(null)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const allAnswered = answers.every(a => a >= 0)

  const handleSubmit = async () => {
    if (!allAnswered) return
    const total = answers.reduce((sum, a) => sum + a, 0)
    setResult(total)
    if (user) {
      setSaving(true)
      const supabase = createClient()
      const interp = getInterpretation(total)
      await supabase.from('tool_results').insert({
        tool_id: tool.id, user_id: user.id,
        answers: { responses: answers }, score: total,
        score_label: interp.label, interpretation: interp.advice,
      })
      setSaved(true)
      setSaving(false)
    }
  }

  if (result !== null) {
    const interp = getInterpretation(result)
    return (
      <main className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-50">
        <nav className="bg-white shadow-sm px-8 py-4 flex justify-between items-center">
          <Link href="/tools" className="text-lg font-semibold text-teal-700">TherapyConnect</Link>
          <Link href="/tools" className="text-sm text-gray-500 hover:text-teal-600">← All tools</Link>
        </nav>
        <div className="max-w-2xl mx-auto px-8 py-10">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">GAD-7 Results</h2>
          <div className={`border rounded-xl p-6 mb-6 ${interp.bg}`}>
            <div className="flex justify-between items-start mb-3">
              <div>
                <p className={`text-xl font-bold ${interp.color}`}>{interp.label}</p>
                <p className="text-sm text-gray-600 mt-1">Score: {result} / 21</p>
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold text-gray-800">{result}</div>
                <div className="text-xs text-gray-500">out of 21</div>
              </div>
            </div>
            <div className="w-full bg-white bg-opacity-60 rounded-full h-3 mb-4">
              <div className="h-3 rounded-full bg-amber-400 transition-all" style={{ width: `${(result / 21) * 100}%` }} />
            </div>
            <p className="text-sm text-gray-700">{interp.advice}</p>
          </div>

          <div className="bg-white rounded-xl p-5 shadow-sm mb-6">
            <h3 className="font-semibold text-gray-800 mb-3">Score guide</h3>
            <div className="space-y-2 text-sm">
              {[
                { range: '0–4', label: 'Minimal anxiety', color: 'bg-green-500' },
                { range: '5–9', label: 'Mild anxiety', color: 'bg-amber-400' },
                { range: '10–14', label: 'Moderate anxiety', color: 'bg-orange-500' },
                { range: '15–21', label: 'Severe anxiety', color: 'bg-red-500' },
              ].map(item => (
                <div key={item.range} className="flex items-center gap-3">
                  <div className={`w-3 h-3 rounded-full ${item.color}`} />
                  <span className="text-gray-500 w-12">{item.range}</span>
                  <span className="text-gray-700">{item.label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6">
            <p className="text-xs text-amber-700">
              <strong>Disclaimer:</strong> The GAD-7 is a screening tool only and does not constitute a diagnosis.
              Results should be discussed with a qualified healthcare professional.
              {saved && ' Your results have been saved.'}
            </p>
          </div>

          <div className="flex gap-3">
            <button onClick={() => { setResult(null); setAnswers(new Array(7).fill(-1)) }}
              className="flex-1 border border-gray-200 py-2.5 rounded-lg text-sm hover:bg-gray-50 transition">Retake</button>
            {user ? (
              <Link href="/dashboard" className="flex-1 bg-teal-600 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-teal-700 transition text-center">Back to dashboard</Link>
            ) : (
              <Link href="/signup" className="flex-1 bg-teal-600 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-teal-700 transition text-center">Save results — sign up free</Link>
            )}
          </div>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-50">
      <nav className="bg-white shadow-sm px-8 py-4 flex justify-between items-center">
        <Link href="/tools" className="text-lg font-semibold text-teal-700">TherapyConnect</Link>
        <Link href="/tools" className="text-sm text-gray-500 hover:text-teal-600">← All tools</Link>
      </nav>
      <div className="max-w-2xl mx-auto px-8 py-10">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">{tool.name}</h2>
        <p className="text-gray-500 mb-2">{tool.description}</p>
        <p className="text-sm text-gray-500 mb-6">Over the <strong>last 2 weeks</strong>, how often have you been bothered by the following?</p>

        <div className="space-y-4 mb-8">
          {questions.map((q, i) => (
            <div key={i} className="bg-white rounded-xl p-5 shadow-sm">
              <p className="text-sm font-medium text-gray-700 mb-3"><span className="text-gray-400 mr-2">{i + 1}.</span>{q}</p>
              <div className="grid grid-cols-2 gap-2">
                {options.map(opt => (
                  <button key={opt.value} onClick={() => { const a = [...answers]; a[i] = opt.value; setAnswers(a) }}
                    className={`py-2 px-3 rounded-lg text-xs font-medium border transition text-left ${
                      answers[i] === opt.value ? 'bg-amber-500 text-white border-amber-500' : 'border-gray-200 text-gray-600 hover:border-amber-300'
                    }`}>
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        <button onClick={handleSubmit} disabled={!allAnswered || saving}
          className="w-full bg-amber-500 text-white py-3 rounded-lg font-medium hover:bg-amber-600 transition disabled:opacity-50">
          {saving ? 'Saving...' : 'See my results'}
        </button>
      </div>
    </main>
  )
}
