'use client'
import { useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'

const questions = [
  "I've been feeling optimistic about the future",
  "I've been feeling useful",
  "I've been feeling relaxed",
  "I've been feeling interested in other people",
  "I've had energy to spare",
  "I've been dealing with problems well",
  "I've been thinking clearly",
  "I've been feeling good about myself",
  "I've been feeling close to other people",
  "I've been feeling confident",
  "I've been able to make up my own mind about things",
  "I've been feeling loved",
  "I've been interested in new things",
  "I've been feeling cheerful",
]

const options = [
  { label: 'None of the time', value: 1 },
  { label: 'Rarely', value: 2 },
  { label: 'Some of the time', value: 3 },
  { label: 'Often', value: 4 },
  { label: 'All of the time', value: 5 },
]

function getInterpretation(score: number) {
  if (score < 40) return {
    label: 'Low wellbeing',
    color: 'text-red-600',
    bg: 'bg-red-50 border-red-200',
    advice: 'Your score suggests low mental wellbeing. Consider speaking with a therapist or GP. Small positive changes in daily routine can make a significant difference.',
  }
  if (score < 55) return {
    label: 'Average wellbeing',
    color: 'text-amber-600',
    bg: 'bg-amber-50 border-amber-200',
    advice: 'Your wellbeing is in the average range. There is room to grow — consider what areas of your life you could nurture further.',
  }
  return {
    label: 'High wellbeing',
    color: 'text-green-600',
    bg: 'bg-green-50 border-green-200',
    advice: 'Your score reflects high mental wellbeing. Continue the habits and connections that support your positive mental health.',
  }
}

export default function WEMWBSTest({ tool, user, profile }: any) {
  const [answers, setAnswers] = useState<number[]>(new Array(14).fill(0))
  const [result, setResult] = useState<number | null>(null)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const allAnswered = answers.every(a => a > 0)
  const score = answers.reduce((sum, a) => sum + a, 0)

  const handleSubmit = async () => {
    if (!allAnswered) return
    setResult(score)
    if (user) {
      setSaving(true)
      const supabase = createClient()
      const interp = getInterpretation(score)
      await supabase.from('tool_results').insert({
        tool_id: tool.id,
        user_id: user.id,
        answers: { responses: answers },
        score,
        score_label: interp.label,
        interpretation: interp.advice,
      })
      setSaved(true)
      setSaving(false)
    }
  }

  if (result !== null) {
    const interp = getInterpretation(result)
    const percentage = Math.round(((result - 14) / (70 - 14)) * 100)
    return (
      <main className="min-h-screen bg-gradient-to-br from-green-50 to-teal-50">
        <nav className="bg-white shadow-sm px-8 py-4 flex justify-between items-center">
          <Link href="/tools" className="text-lg font-semibold text-teal-700">TherapyConnect</Link>
          <Link href="/tools" className="text-sm text-gray-500 hover:text-teal-600">← All tools</Link>
        </nav>
        <div className="max-w-2xl mx-auto px-8 py-10">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">WEMWBS Results</h2>
          <div className={`border rounded-xl p-6 mb-6 ${interp.bg}`}>
            <div className="flex justify-between items-start mb-3">
              <div>
                <p className={`text-xl font-bold ${interp.color}`}>{interp.label}</p>
                <p className="text-sm text-gray-600 mt-1">Score: {result} / 70</p>
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold text-gray-800">{result}</div>
                <div className="text-xs text-gray-500">out of 70</div>
              </div>
            </div>
            <div className="w-full bg-white bg-opacity-60 rounded-full h-3 mb-4">
              <div className="h-3 rounded-full bg-green-500 transition-all" style={{ width: `${percentage}%` }} />
            </div>
            <p className="text-sm text-gray-700">{interp.advice}</p>
          </div>
          <div className="bg-white rounded-xl p-5 shadow-sm mb-6">
            <h3 className="font-semibold text-gray-800 mb-3">Understanding your score</h3>
            <div className="space-y-2 text-sm">
              {[
                { range: 'Below 40', label: 'Low wellbeing', color: 'bg-red-400' },
                { range: '40–54', label: 'Average wellbeing', color: 'bg-amber-400' },
                { range: '55–70', label: 'High wellbeing', color: 'bg-green-500' },
              ].map(item => (
                <div key={item.range} className="flex items-center gap-3">
                  <div className={`w-3 h-3 rounded-full ${item.color}`} />
                  <span className="text-gray-500 w-24">{item.range}</span>
                  <span className="text-gray-700">{item.label}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6">
            <p className="text-xs text-amber-700">
              <strong>Disclaimer:</strong> WEMWBS is a screening tool and does not constitute a clinical diagnosis.
              {saved && ' Your results have been saved.'}
            </p>
          </div>
          <div className="flex gap-3">
            <button onClick={() => { setResult(null); setAnswers(new Array(14).fill(0)) }}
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
    <main className="min-h-screen bg-gradient-to-br from-green-50 to-teal-50">
      <nav className="bg-white shadow-sm px-8 py-4 flex justify-between items-center">
        <Link href="/tools" className="text-lg font-semibold text-teal-700">TherapyConnect</Link>
        <Link href="/tools" className="text-sm text-gray-500 hover:text-teal-600">← All tools</Link>
      </nav>
      <div className="max-w-2xl mx-auto px-8 py-10">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">{tool.name}</h2>
        <p className="text-gray-500 mb-2">{tool.description}</p>
        <p className="text-sm text-gray-500 mb-6">
          Below are some statements about feelings and thoughts. Please select the answer that best describes
          your experience over the <strong>last 2 weeks</strong>.
        </p>
        <div className="space-y-4 mb-8">
          {questions.map((q, i) => (
            <div key={i} className="bg-white rounded-xl p-5 shadow-sm">
              <p className="text-sm font-medium text-gray-700 mb-3">
                <span className="text-gray-400 mr-2">{i + 1}.</span>{q}
              </p>
              <div className="flex gap-2">
                {options.map(opt => (
                  <button key={opt.value}
                    onClick={() => { const a = [...answers]; a[i] = opt.value; setAnswers(a) }}
                    className={`flex-1 py-2 rounded-lg text-xs font-medium border transition ${
                      answers[i] === opt.value
                        ? 'bg-green-600 text-white border-green-600'
                        : 'border-gray-200 text-gray-500 hover:border-green-300'
                    }`}>
                    <div className="text-center font-bold">{opt.value}</div>
                  </button>
                ))}
              </div>
              <div className="flex justify-between mt-1">
                <span className="text-xs text-gray-400">None of the time</span>
                <span className="text-xs text-gray-400">All of the time</span>
              </div>
            </div>
          ))}
        </div>
        <div className="bg-gray-50 rounded-xl p-4 mb-6 text-center">
          <p className="text-sm text-gray-600">
            {allAnswered ? `Total score: ${score} / 70` : `${answers.filter(a => a > 0).length} of ${questions.length} answered`}
          </p>
        </div>
        <button onClick={handleSubmit} disabled={!allAnswered || saving}
          className="w-full bg-green-600 text-white py-3 rounded-lg font-medium hover:bg-green-700 transition disabled:opacity-50">
          {saving ? 'Saving...' : 'See my results'}
        </button>
      </div>
    </main>
  )
}