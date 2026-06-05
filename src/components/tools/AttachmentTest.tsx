'use client'

import { useState } from 'react'
import Link from 'next/link'

const questions = [
  {
    id: 1,
    text: 'I find it relatively easy to get close to other people.',
    trait: 'secure',
  },
  {
    id: 2,
    text: 'I worry about being abandoned by people I care about.',
    trait: 'anxious',
  },
  {
    id: 3,
    text: 'I am comfortable depending on other people.',
    trait: 'secure',
  },
  {
    id: 4,
    text: 'I prefer not to rely too much on others.',
    trait: 'avoidant',
  },
  {
    id: 5,
    text: 'I often worry that others do not care about me as much as I care about them.',
    trait: 'anxious',
  },
  {
    id: 6,
    text: 'I feel comfortable sharing personal thoughts and feelings.',
    trait: 'secure',
  },
  {
    id: 7,
    text: 'I find it difficult to trust others completely.',
    trait: 'avoidant',
  },
  {
    id: 8,
    text: 'I seek a lot of reassurance in relationships.',
    trait: 'anxious',
  },
  {
    id: 9,
    text: 'I generally believe people will be there when I need them.',
    trait: 'secure',
  },
  {
    id: 10,
    text: 'Being too emotionally close to others can feel uncomfortable.',
    trait: 'avoidant',
  },
  {
    id: 11,
    text: 'I worry that people may leave me unexpectedly.',
    trait: 'anxious',
  },
  {
    id: 12,
    text: 'I feel comfortable balancing independence and closeness.',
    trait: 'secure',
  },
  {
    id: 13,
    text: 'I prefer solving problems on my own rather than asking for support.',
    trait: 'avoidant',
  },
  {
    id: 14,
    text: 'I become distressed when I feel disconnected from important people.',
    trait: 'anxious',
  },
  {
    id: 15,
    text: 'I am generally comfortable with intimacy and emotional closeness.',
    trait: 'secure',
  },
]

const labels = [
  'Strongly disagree',
  'Disagree',
  'Neutral',
  'Agree',
  'Strongly agree',
]

const attachmentDescriptions = {
  secure: {
    title: 'Secure Attachment',
    color: '#10b981',
    description:
      'You tend to be comfortable with both closeness and independence. You generally trust others and feel secure in relationships.',
  },
  anxious: {
    title: 'Anxious Attachment',
    color: '#f59e0b',
    description:
      'You may seek reassurance and worry about rejection or abandonment. Relationships can feel emotionally intense at times.',
  },
  avoidant: {
    title: 'Avoidant Attachment',
    color: '#3b82f6',
    description:
      'You tend to value independence highly and may feel uncomfortable relying on others or becoming emotionally vulnerable.',
  },
}

export default function AttachmentStyleQuestionnaire({
  tool,
  user,
}: any) {
  const [answers, setAnswers] = useState<
    Record<number, number>
  >({})

  const [result, setResult] = useState<
    string | null
  >(null)

  const calculateResults = () => {
    const scores = {
      secure: 0,
      anxious: 0,
      avoidant: 0,
    }

    questions.forEach(question => {
      scores[
        question.trait as keyof typeof scores
      ] += answers[question.id] || 0
    })

    const highest = Object.entries(scores).sort(
      (a, b) => b[1] - a[1]
    )[0][0]

    setResult(highest)
  }

  if (result) {
    const profile =
      attachmentDescriptions[
        result as keyof typeof attachmentDescriptions
      ]

    return (
      <main className="min-h-screen bg-gradient-to-br from-blue-50 to-cyan-50">
        <nav className="bg-white shadow-sm px-8 py-4 flex justify-between items-center">
          <Link
            href="/tools"
            className="text-lg font-semibold text-cyan-700"
          >
            TherapyConnect
          </Link>

          <Link
            href="/tools"
            className="text-sm text-gray-500 hover:text-cyan-600"
          >
            ← All tools
          </Link>
        </nav>

        <div className="max-w-3xl mx-auto px-8 py-10">

          <h2 className="text-2xl font-bold text-gray-800 mb-2">
            Your Attachment Style
          </h2>

          <p className="text-gray-500 mb-8">
            This is a self-reflection exercise and
            not a clinical assessment.
          </p>

          <div className="bg-white rounded-xl shadow-sm p-6 mb-6">

            <h3
              className="text-xl font-bold mb-4"
              style={{ color: profile.color }}
            >
              {profile.title}
            </h3>

            <p className="text-gray-600">
              {profile.description}
            </p>

          </div>

          <div className="bg-white rounded-xl shadow-sm p-6 mb-6">

            <h3 className="font-semibold text-gray-800 mb-3">
              Reflection
            </h3>

            <p className="text-sm text-gray-600">
              Attachment styles are patterns that
              influence how people experience
              relationships, trust, closeness, and
              emotional support. Many people show
              characteristics from more than one
              attachment style.
            </p>

          </div>

          <div className="flex gap-3">

            <button
              onClick={() => {
                setAnswers({})
                setResult(null)
              }}
              className="flex-1 border border-gray-200 py-3 rounded-lg hover:bg-gray-50 transition"
            >
              Retake Questionnaire
            </button>

            {!user && (
              <Link
                href="/signup"
                className="flex-1 bg-cyan-600 text-white py-3 rounded-lg text-center hover:bg-cyan-700 transition"
              >
                Save results — sign up free
              </Link>
            )}

            {user && (
              <Link
                href="/dashboard"
                className="flex-1 bg-cyan-600 text-white py-3 rounded-lg text-center hover:bg-cyan-700 transition"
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
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-cyan-50">
      <nav className="bg-white shadow-sm px-8 py-4 flex justify-between items-center">
        <Link
          href="/tools"
          className="text-lg font-semibold text-cyan-700"
        >
          TherapyConnect
        </Link>

        <Link
          href="/tools"
          className="text-sm text-gray-500 hover:text-cyan-600"
        >
          ← All tools
        </Link>
      </nav>

      <div className="max-w-3xl mx-auto px-8 py-10">

        <h2 className="text-2xl font-bold text-gray-800 mb-2">
          {tool?.name ||
            'Attachment Style Questionnaire'}
        </h2>

        <p className="text-gray-500 mb-8">
          Rate how much each statement describes
          you.
        </p>

        <div className="space-y-6">

          {questions.map(question => (
            <div
              key={question.id}
              className="bg-white rounded-xl p-5 shadow-sm"
            >
              <p className="font-medium text-gray-700 mb-4">
                {question.text}
              </p>

              <div className="flex gap-2">

                {[1, 2, 3, 4, 5].map(value => (
                  <button
                    key={value}
                    onClick={() =>
                      setAnswers(prev => ({
                        ...prev,
                        [question.id]: value,
                      }))
                    }
                    className={`flex-1 py-2 rounded-lg border text-xs font-medium transition ${
                      answers[question.id] === value
                        ? 'bg-cyan-600 text-white border-cyan-600'
                        : 'border-gray-200 hover:border-cyan-300'
                    }`}
                  >
                    {value}
                  </button>
                ))}

              </div>

              <div className="flex justify-between mt-2">
                <span className="text-xs text-gray-400">
                  {labels[0]}
                </span>

                <span className="text-xs text-gray-400">
                  {labels[4]}
                </span>
              </div>

            </div>
          ))}

        </div>

        <button
          onClick={calculateResults}
          disabled={
            Object.keys(answers).length <
            questions.length
          }
          className="w-full mt-8 bg-cyan-600 text-white py-3 rounded-lg font-medium hover:bg-cyan-700 transition disabled:opacity-50"
        >
          See My Results
        </button>

      </div>
    </main>
  )
}