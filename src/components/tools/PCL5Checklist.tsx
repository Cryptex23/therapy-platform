'use client'

import { useState } from 'react'
import Link from 'next/link'

const questions = [
  { id: 1, text: 'Repeated, disturbing, and unwanted memories of the stressful experience?' },
  { id: 2, text: 'Repeated, disturbing dreams related to the stressful experience?' },
  { id: 3, text: 'Suddenly feeling or acting as if the stressful experience were happening again?' },
  { id: 4, text: 'Feeling very upset when reminded of the stressful experience?' },
  { id: 5, text: 'Having strong physical reactions when reminded of the stressful experience?' },
  { id: 6, text: 'Avoiding memories, thoughts, or feelings related to the stressful experience?' },
  { id: 7, text: 'Avoiding external reminders of the stressful experience?' },
  { id: 8, text: 'Trouble remembering important parts of the stressful experience?' },
  { id: 9, text: 'Having strong negative beliefs about yourself, others, or the world?' },
  { id: 10, text: 'Blaming yourself or someone else for the stressful experience?' },
  { id: 11, text: 'Having strong negative feelings such as fear, anger, guilt, or shame?' },
  { id: 12, text: 'Loss of interest in activities you once enjoyed?' },
  { id: 13, text: 'Feeling distant or cut off from other people?' },
  { id: 14, text: 'Trouble experiencing positive feelings?' },
  { id: 15, text: 'Feeling irritable or having angry outbursts?' },
  { id: 16, text: 'Taking unnecessary risks or engaging in reckless behaviour?' },
  { id: 17, text: 'Being "super alert" or watchful?' },
  { id: 18, text: 'Feeling jumpy or easily startled?' },
  { id: 19, text: 'Difficulty concentrating?' },
  { id: 20, text: 'Difficulty falling or staying asleep?' },
]

const LABELS = [
  'Not at all',
  'A little bit',
  'Moderately',
  'Quite a bit',
  'Extremely',
]

const QUESTIONS_PER_PAGE = 5

export default function PCL5Checklist({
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
    let total = 0

    questions.forEach(q => {
      total += answers[q.id] ?? 0
    })

    setResult(total)
  }

  const getSeverity = (score: number) => {
    if (score >= 50) return 'Very High'
    if (score >= 33) return 'High'
    if (score >= 20) return 'Moderate'
    return 'Low'
  }

  const getInterpretation = (score: number) => {
    if (score >= 50) {
      return 'Your responses indicate a very high level of PTSD-related symptoms. Professional assessment may be helpful.'
    }

    if (score >= 33) {
      return 'Your responses indicate significant PTSD-related symptoms that may benefit from further evaluation.'
    }

    if (score >= 20) {
      return 'You reported some PTSD-related symptoms. Monitoring and support may be beneficial.'
    }

    return 'Your responses suggest relatively low levels of PTSD-related symptoms.'
  }

  if (result !== null) {
    const severity = getSeverity(result)

    return (
      <main className="min-h-screen bg-gradient-to-br from-red-50 to-orange-50">
        <nav className="bg-white shadow-sm px-8 py-4 flex justify-between items-center">
          <Link
            href="/tools"
            className="text-lg font-semibold text-red-700"
          >
            TherapyConnect
          </Link>

          <Link
            href="/tools"
            className="text-sm text-gray-500 hover:text-red-600"
          >
            ← All tools
          </Link>
        </nav>

        <div className="max-w-3xl mx-auto px-8 py-10">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">
            Your Results
          </h2>

          <p className="text-gray-500 mb-8">
            PTSD Checklist (PCL-5)
          </p>

          <div className="bg-white rounded-xl p-6 shadow-sm mb-6">
            <div className="flex justify-between items-center mb-4">
              <div>
                <h3 className="font-semibold text-gray-800">
                  Symptom Severity
                </h3>
                <span className="text-sm text-gray-500">
                  {severity}
                </span>
              </div>

              <span className="text-3xl font-bold text-red-600">
                {result}/80
              </span>
            </div>

            <div className="w-full bg-gray-100 rounded-full h-3 mb-4">
              <div
                className="bg-red-500 h-3 rounded-full transition-all duration-1000"
                style={{
                  width: `${(result / 80) * 100}%`,
                }}
              />
            </div>

            <p className="text-sm text-gray-600">
              {getInterpretation(result)}
            </p>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm mb-6">
            <h3 className="font-semibold text-gray-800 mb-3">
              Important
            </h3>

            <p className="text-sm text-gray-600 mb-3">
              This questionnaire is a screening tool and
              does not diagnose PTSD.
            </p>

            <p className="text-sm text-gray-600">
              If symptoms are causing distress or affecting
              daily functioning, consider speaking with a
              qualified mental health professional.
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
                className="flex-1 bg-red-600 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-red-700 transition text-center"
              >
                Save results — sign up free
              </Link>
            )}

            {user && (
              <Link
                href="/dashboard"
                className="flex-1 bg-red-600 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-red-700 transition text-center"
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
    <main className="min-h-screen bg-gradient-to-br from-red-50 to-orange-50">
      <nav className="bg-white shadow-sm px-8 py-4 flex justify-between items-center">
        <Link
          href="/tools"
          className="text-lg font-semibold text-red-700"
        >
          TherapyConnect
        </Link>

        <Link
          href="/tools"
          className="text-sm text-gray-500 hover:text-red-600"
        >
          ← All tools
        </Link>
      </nav>

      <div className="max-w-2xl mx-auto px-8 py-10">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">
            {tool?.name || 'PCL-5 PTSD Checklist'}
          </h2>

          <p className="text-gray-500 mb-4">
            Over the past month, how much have you been
            bothered by the following problems?
          </p>

          <div className="flex gap-2 mb-4">
            {Array.from(
              { length: totalPages },
              (_, i) => (
                <div
                  key={i}
                  className={`h-1.5 flex-1 rounded-full ${
                    i <= page
                      ? 'bg-red-500'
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

              <div className="grid grid-cols-1 gap-2">
                {[0, 1, 2, 3, 4].map(val => (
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
                        ? 'bg-red-600 text-white border-red-600'
                        : 'border-gray-200 text-gray-500 hover:border-red-300'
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
              className="flex-1 bg-red-600 text-white py-3 rounded-lg font-medium hover:bg-red-700 transition disabled:opacity-50"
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
              className="flex-1 bg-red-600 text-white py-3 rounded-lg font-medium hover:bg-red-700 transition disabled:opacity-50"
            >
              See my results
            </button>
          )}
        </div>
      </div>
    </main>
  )
}