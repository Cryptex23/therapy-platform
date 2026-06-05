'use client'
import { useState } from 'react'
import Link from 'next/link'
// import { createClient } from '@/lib/supabase/client' // Uncomment when score storage is enabled

const questions = [
  'Little interest or pleasure in doing things',
  'Feeling down, depressed, or hopeless',
  'Trouble falling or staying asleep, or sleeping too much',
  'Feeling tired or having little energy',
  'Poor appetite or overeating',
  'Feeling bad about yourself — or that you are a failure or have let yourself or your family down',
  'Trouble concentrating on things, such as reading the newspaper or watching television',
  'Moving or speaking so slowly that other people could have noticed? Or the opposite — being so fidgety or restless that you have been moving around a lot more than usual',
  'Thoughts that you would be better off dead or of hurting yourself in some way',
]

const options = [
  { label: 'Not at all', value: 0 },
  { label: 'Several days', value: 1 },
  { label: 'More than half the days', value: 2 },
  { label: 'Nearly every day', value: 3 },
]

function getInterpretation(score: number) {
  if (score <= 4) return {
    label: 'Minimal depression',
    color: 'text-green-600',
    bg: 'bg-green-50 border-green-200',
    advice: 'Your score suggests minimal depressive symptoms. Continue monitoring your mood and reach out if symptoms worsen.',
  }
  if (score <= 9) return {
    label: 'Mild depression',
    color: 'text-amber-600',
    bg: 'bg-amber-50 border-amber-200',
    advice: 'Your score suggests mild depressive symptoms. Consider speaking with a GP or therapist if these symptoms persist.',
  }
  if (score <= 14) return {
    label: 'Moderate depression',
    color: 'text-orange-600',
    bg: 'bg-orange-50 border-orange-200',
    advice: 'Your score suggests moderate depression. We recommend speaking with a healthcare professional or therapist.',
  }
  if (score <= 19) return {
    label: 'Moderately severe depression',
    color: 'text-red-600',
    bg: 'bg-red-50 border-red-200',
    advice: 'Your score indicates moderately severe depression. Please speak with a GP or mental health professional as soon as possible.',
  }
  return {
    label: 'Severe depression',
    color: 'text-red-700',
    bg: 'bg-red-100 border-red-300',
    advice: 'Your score indicates severe depression. Please contact a healthcare professional urgently.',
  }
}

export default function PHQ9Test({ tool, user, profile }: any) {
  const [answers, setAnswers] = useState<number[]>(new Array(9).fill(-1))
  const [result, setResult] = useState<number | null>(null)

  const allAnswered = answers.every(a => a >= 0)
  const score = answers.filter(a => a >= 0).reduce((sum, a) => sum + a, 0)

  const handleSubmit = () => {
    if (!allAnswered) return
    setResult(answers.reduce((sum, a) => sum + a, 0))
    // Scores are NOT stored — results shown in browser only
    // To enable storage in future, uncomment below and add consent UI:
    // const supabase = createClient()
    // const interp = getInterpretation(total)
    // await supabase.from('tool_results').insert({
    //   tool_id: tool.id,
    //   user_id: user.id,
    //   answers: { responses: answers },
    //   score: total,
    //   score_label: interp.label,
    //   interpretation: interp.advice,
    // })
  }

  if (result !== null) {
    const interp = getInterpretation(result)
    const q9Answer = answers[8]

    return (
      <main className="min-h-screen bg-gradient-to-br from-blue-50 to-teal-50">
        <nav className="bg-white shadow-sm px-8 py-4 flex justify-between items-center">
          <Link href="/tools" className="text-lg font-semibold text-teal-700">TherapyConnect</Link>
          <Link href="/tools" className="text-sm text-gray-500 hover:text-teal-600">← All tools</Link>
        </nav>
        <div className="max-w-2xl mx-auto px-8 py-10">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">PHQ-9 Results</h2>
          <p className="text-xs text-gray-400 mb-6">
            These results are shown in your browser only and are not stored or shared with anyone.
          </p>

          <div className={`border rounded-xl p-6 mb-6 ${interp.bg}`}>
            <div className="flex justify-between items-start mb-3">
              <div>
                <p className={`text-xl font-bold ${interp.color}`}>{interp.label}</p>
                <p className="text-sm text-gray-600 mt-1">Score: {result} / 27</p>
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold text-gray-800">{result}</div>
                <div className="text-xs text-gray-500">out of 27</div>
              </div>
            </div>
            <div className="w-full bg-white bg-opacity-60 rounded-full h-3 mb-4">
              <div className="h-3 rounded-full bg-blue-500 transition-all"
                style={{ width: `${(result / 27) * 100}%` }} />
            </div>
            <p className="text-sm text-gray-700">{interp.advice}</p>
          </div>

          {q9Answer > 0 && (
            <div className="bg-red-50 border border-red-300 rounded-xl p-5 mb-6">
              <p className="font-semibold text-red-700 mb-2">⚠ Important — Question 9 response</p>
              <p className="text-sm text-red-700 mb-3">
                You indicated experiencing thoughts of self-harm. Please reach out for support immediately.
              </p>
              <div className="space-y-1">
                <p className="text-sm font-medium text-red-700">Crisis resources:</p>
                <p className="text-sm text-red-600">• Samaritans: 116 123 (UK, free, 24/7)</p>
                <p className="text-sm text-red-600">• Crisis text line: Text SHOUT to 85258 (UK)</p>
                <p className="text-sm text-red-600">• iCall: 9152987821 (India)</p>
                <p className="text-sm text-red-600">• 988 Suicide & Crisis Lifeline (USA)</p>
                <p className="text-sm text-red-600">• Emergency: 999 / 112 / 911</p>
              </div>
            </div>
          )}

          <div className="bg-white rounded-xl p-5 shadow-sm mb-6">
            <h3 className="font-semibold text-gray-800 mb-3">Score guide</h3>
            <div className="space-y-2 text-sm">
              {[
                { range: '0–4', label: 'Minimal', color: 'bg-green-500' },
                { range: '5–9', label: 'Mild', color: 'bg-amber-400' },
                { range: '10–14', label: 'Moderate', color: 'bg-orange-500' },
                { range: '15–19', label: 'Moderately severe', color: 'bg-red-500' },
                { range: '20–27', label: 'Severe', color: 'bg-red-700' },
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
              <strong>Disclaimer:</strong> The PHQ-9 is a validated screening tool but does not constitute
              a clinical diagnosis. Results are for personal reflection only and are not stored.
              Please discuss any concerns with a qualified healthcare professional.
            </p>
          </div>

          <div className="flex gap-3">
            <button onClick={() => { setResult(null); setAnswers(new Array(9).fill(-1)) }}
              className="flex-1 border border-gray-200 py-2.5 rounded-lg text-sm hover:bg-gray-50 transition">
              Retake
            </button>
            {user ? (
              <Link href="/dashboard"
                className="flex-1 bg-teal-600 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-teal-700 transition text-center">
                Back to dashboard
              </Link>
            ) : (
              <Link href="/signup"
                className="flex-1 bg-teal-600 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-teal-700 transition text-center">
                Create free account
              </Link>
            )}
          </div>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-teal-50">
      <nav className="bg-white shadow-sm px-8 py-4 flex justify-between items-center">
        <Link href="/tools" className="text-lg font-semibold text-teal-700">TherapyConnect</Link>
        <Link href="/tools" className="text-sm text-gray-500 hover:text-teal-600">← All tools</Link>
      </nav>
      <div className="max-w-2xl mx-auto px-8 py-10">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">{tool.name}</h2>
        <p className="text-gray-500 mb-2">{tool.description}</p>
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-6 text-xs text-blue-700">
          🔒 Your answers are processed in your browser only. Nothing is stored or shared.
        </div>
        <p className="text-sm text-gray-500 mb-6">
          Over the <strong>last 2 weeks</strong>, how often have you been bothered by any of the following?
        </p>

        <div className="space-y-4 mb-8">
          {questions.map((q, i) => (
            <div key={i} className={`bg-white rounded-xl p-5 shadow-sm border-2 transition ${
              i === 8 ? 'border-red-100' : 'border-transparent'
            }`}>
              {i === 8 && (
                <div className="bg-red-50 rounded-lg p-2 mb-3">
                  <p className="text-xs text-red-600 font-medium">
                    This question is important. Please answer honestly — your response helps ensure you get appropriate support.
                  </p>
                </div>
              )}
              <p className="text-sm font-medium text-gray-700 mb-3">
                <span className="text-gray-400 mr-2">{i + 1}.</span>{q}
              </p>
              <div className="grid grid-cols-2 gap-2">
                {options.map(opt => (
                  <button key={opt.value} onClick={() => {
                    const a = [...answers]; a[i] = opt.value; setAnswers(a)
                  }}
                    className={`py-2 px-3 rounded-lg text-xs font-medium border transition text-left ${
                      answers[i] === opt.value
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'border-gray-200 text-gray-600 hover:border-blue-300'
                    }`}>
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="bg-gray-50 rounded-xl p-4 mb-6 text-center">
          <p className="text-sm text-gray-600">
            {allAnswered
              ? `Total score: ${score} / 27`
              : `${answers.filter(a => a >= 0).length} of ${questions.length} answered`}
          </p>
        </div>

        <button onClick={handleSubmit} disabled={!allAnswered}
          className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition disabled:opacity-50">
          See my results
        </button>
      </div>
    </main>
  )
}