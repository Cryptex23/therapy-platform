'use client'

import { useState } from 'react'
import Link from 'next/link'

const questions = [
  { id: 1, text: 'I feel that I am a person of worth, at least on an equal plane with others.', reverse: false },
  { id: 2, text: 'I feel that I have a number of good qualities.', reverse: false },
  { id: 3, text: 'All in all, I am inclined to feel that I am a failure.', reverse: true },
  { id: 4, text: 'I am able to do things as well as most other people.', reverse: false },
  { id: 5, text: 'I feel I do not have much to be proud of.', reverse: true },
  { id: 6, text: 'I take a positive attitude toward myself.', reverse: false },
  { id: 7, text: 'On the whole, I am satisfied with myself.', reverse: false },
  { id: 8, text: 'I wish I could have more respect for myself.', reverse: true },
  { id: 9, text: 'I certainly feel useless at times.', reverse: true },
  { id: 10, text: 'At times I think I am no good at all.', reverse: true },
]

const LABELS = [
  'Strongly disagree',
  'Disagree',
  'Agree',
  'Strongly agree',
]

const QUESTIONS_PER_PAGE = 5

export default function RosenbergSelfEsteemScale({
  tool,
  user,
}: any) {
  const [answers, setAnswers] = useState<Record<number, number>>({})
  const [page, setPage] = useState(0)
  const [result, setResult] = useState<number | null>(null)

  const totalPages = Math.ceil(
    questions.length / QUESTIONS_PER_PAGE
  )

  const pageQuestions = questions.slice(
    page * QUESTIONS_PER_PAGE,
    (page + 1) * QUESTIONS_PER_PAGE
  )

  const answered = pageQuestions.filter(
    q => answers[q.id] !== undefined
  ).length

  const allAnswered = answered === pageQuestions.length

  const calculateResults = () => {
    let score = 0

    questions.forEach(q => {
      const raw = answers[q.id]

      if (raw === undefined) return

      score += q.reverse ? 3 - raw : raw
    })

    setResult(score)
  }

  const getLevel = (score: number) => {
    if (score >= 25) return 'High'
    if (score >= 15) return 'Average'
    return 'Low'
  }

  const getInterpretation = (score: number) => {
    const level = getLevel(score)

    if (level === 'High') {
      return 'Your responses suggest healthy self-esteem. You generally view yourself positively and recognise your strengths and value.'
    }

    if (level === 'Average') {
      return 'Your self-esteem appears balanced. Like most people, you may feel confident in some situations and less confident in others.'
    }

    return 'Your responses suggest lower self-esteem. You may be experiencing self-doubt, self-criticism, or difficulty recognising your strengths.'
  }

  if (result !== null) {
    const level = getLevel(result)

    return (
      <main className="min-h-screen bg-gradient-to-br from-teal-50 to-blue-50">
        <nav className="bg-white shadow-sm px-8 py-4 flex justify-between items-center">
          <Link
            href="/tools"
            className="text-lg font-semibold text-teal-700"
          >
            TherapyConnect
          </Link>

          <Link
            href="/tools"
            className="text-sm text-gray-500 hover:text-teal-600"
          >
            ← All tools
          </Link>
        </nav>

        <div className="max-w-3xl mx-auto px-8 py-10">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">
            Your Results
          </h2>

          <p className="text-gray-500 mb-8">
            Rosenberg Self-Esteem Scale
          </p>

          <div className="bg-white rounded-xl p-6 shadow-sm mb-6">
            <div className="flex justify-between items-center mb-4">
              <div>
                <h3 className="font-semibold text-gray-800">
                  Self-Esteem
                </h3>
                <span className="text-sm text-gray-500">
                  {level}
                </span>
              </div>

              <span className="text-3xl font-bold text-teal-600">
                {result}/30
              </span>
            </div>

            <div className="w-full bg-gray-100 rounded-full h-3 mb-4">
              <div
                className="bg-teal-600 h-3 rounded-full transition-all duration-1000"
                style={{
                  width: `${(result / 30) * 100}%`,
                }}
              />
            </div>

            <p className="text-gray-600 text-sm">
              {getInterpretation(result)}
            </p>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm mb-6">
            <h3 className="font-semibold text-gray-800 mb-3">
              What does this mean?
            </h3>

            <p className="text-sm text-gray-600 mb-3">
              Self-esteem reflects how positively or negatively
              you view yourself. It influences confidence,
              relationships, resilience, and emotional wellbeing.
            </p>

            <p className="text-xs text-gray-400">
              This assessment is intended for self-reflection and
              is not a clinical diagnosis.
            </p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => {
                setResult(null)
                setAnswers({})
                setPage(0)
              }}
              className="flex-1 border border-gray-200 py-2.5 rounded-lg text-sm hover:bg-gray-50 transition"
            >
              Retake test
            </button>

            {!user && (
              <Link
                href="/signup"
                className="flex-1 bg-teal-600 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-teal-700 transition text-center"
              >
                Save results — sign up free
              </Link>
            )}

            {user && (
              <Link
                href="/dashboard"
                className="flex-1 bg-teal-600 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-teal-700 transition text-center"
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
    <main className="min-h-screen bg-gradient-to-br from-teal-50 to-blue-50">
      <nav className="bg-white shadow-sm px-8 py-4 flex justify-between items-center">
        <Link
          href="/tools"
          className="text-lg font-semibold text-teal-700"
        >
          TherapyConnect
        </Link>

        <Link
          href="/tools"
          className="text-sm text-gray-500 hover:text-teal-600"
        >
          ← All tools
        </Link>
      </nav>

      <div className="max-w-2xl mx-auto px-8 py-10">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">
            {tool?.name || 'Rosenberg Self-Esteem Scale'}
          </h2>

          <p className="text-gray-500 mb-4">
            Assess your overall self-esteem and self-worth.
          </p>

          <div className="flex gap-2 mb-4">
            {Array.from(
              { length: totalPages },
              (_, i) => (
                <div
                  key={i}
                  className={`h-1.5 flex-1 rounded-full ${
                    i <= page
                      ? 'bg-teal-500'
                      : 'bg-gray-200'
                  }`}
                />
              )
            )}
          </div>

          <p className="text-xs text-gray-400">
            Page {page + 1} of {totalPages} ·{' '}
            {Object.keys(answers).length}/
            {questions.length} answered
          </p>
        </div>

        <div className="space-y-6 mb-8">
          {pageQuestions.map(q => (
            <div
              key={q.id}
              className="bg-white rounded-xl p-5 shadow-sm"
            >
              <p className="text-sm font-medium text-gray-700 mb-4">
                {q.text}
              </p>

              <div className="grid grid-cols-2 gap-2">
                {[0, 1, 2, 3].map(val => (
                  <button
                    key={val}
                    onClick={() =>
                      setAnswers(a => ({
                        ...a,
                        [q.id]: val,
                      }))
                    }
                    className={`p-2 rounded-lg text-xs font-medium border transition ${
                      answers[q.id] === val
                        ? 'bg-teal-600 text-white border-teal-600'
                        : 'border-gray-200 text-gray-500 hover:border-teal-300'
                    }`}
                  >
                    {LABELS[val]}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="flex gap-3">
          {page > 0 && (
            <button
              onClick={() =>
                setPage(p => p - 1)
              }
              className="flex-1 border border-gray-200 py-3 rounded-lg text-sm hover:bg-gray-50 transition"
            >
              ← Back
            </button>
          )}

          {page < totalPages - 1 ? (
            <button
              onClick={() =>
                setPage(p => p + 1)
              }
              disabled={!allAnswered}
              className="flex-1 bg-teal-600 text-white py-3 rounded-lg font-medium hover:bg-teal-700 transition disabled:opacity-50"
            >
              Next →
            </button>
          ) : (
            <button
              onClick={calculateResults}
              disabled={
                Object.keys(answers).length <
                questions.length
              }
              className="flex-1 bg-teal-600 text-white py-3 rounded-lg font-medium hover:bg-teal-700 transition disabled:opacity-50"
            >
              See my results
            </button>
          )}
        </div>
      </div>
    </main>
  )
}