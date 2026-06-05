'use client'

import { useState } from 'react'
import Link from 'next/link'

const questions = [
  {
    id: 1,
    text: 'When I feel stressed, I make a plan and take action.',
    trait: 'problem',
  },
  {
    id: 2,
    text: 'I seek support or advice from others.',
    trait: 'support',
  },
  {
    id: 3,
    text: 'I try to distract myself from the situation.',
    trait: 'avoidant',
  },
  {
    id: 4,
    text: 'I analyse the situation to understand it better.',
    trait: 'problem',
  },
  {
    id: 5,
    text: 'I talk to trusted people about how I feel.',
    trait: 'support',
  },
  {
    id: 6,
    text: 'I put off dealing with stressful situations.',
    trait: 'avoidant',
  },
  {
    id: 7,
    text: 'I focus on practical steps that I can control.',
    trait: 'problem',
  },
  {
    id: 8,
    text: 'I feel better when I share my concerns with others.',
    trait: 'support',
  },
  {
    id: 9,
    text: 'I avoid thinking about stressful situations.',
    trait: 'avoidant',
  },
  {
    id: 10,
    text: 'I break problems into smaller manageable parts.',
    trait: 'problem',
  },
  {
    id: 11,
    text: 'I actively seek emotional support.',
    trait: 'support',
  },
  {
    id: 12,
    text: 'I withdraw from people when stressed.',
    trait: 'avoidant',
  },
  {
    id: 13,
    text: 'I look for solutions instead of dwelling on the problem.',
    trait: 'problem',
  },
  {
    id: 14,
    text: 'I feel reassured when others listen to me.',
    trait: 'support',
  },
  {
    id: 15,
    text: 'I hope the situation will improve on its own.',
    trait: 'avoidant',
  },
]

const profiles = {
  problem: {
    title: 'Problem-Focused Coping',
    color: '#10b981',
    description:
      'You tend to manage stress by analysing situations, planning, and taking practical action. This approach is often helpful when aspects of a situation can be influenced or changed.',
  },
  support: {
    title: 'Support-Seeking Coping',
    color: '#3b82f6',
    description:
      'You tend to manage stress by seeking emotional support, reassurance, advice, and connection with others.',
  },
  avoidant: {
    title: 'Avoidant Coping',
    color: '#f59e0b',
    description:
      'You tend to manage stress by stepping away from stressful situations, distracting yourself, or delaying engagement. While this may provide short-term relief, it can sometimes make problems feel larger over time.',
  },
}

const labels = [
  'Strongly disagree',
  'Disagree',
  'Neutral',
  'Agree',
  'Strongly agree',
]

export default function StressResponseStyle({
  tool,
  user,
}: any) {
  const [answers, setAnswers] = useState<Record<number, number>>({})
  const [result, setResult] = useState<string | null>(null)

  const calculateResults = () => {
    const scores = {
      problem: 0,
      support: 0,
      avoidant: 0,
    }

    questions.forEach(question => {
      scores[
        question.trait as keyof typeof scores
      ] += answers[question.id] || 0
    })

    const dominantStyle = Object.entries(scores)
      .sort((a, b) => b[1] - a[1])[0][0]

    setResult(dominantStyle)
  }

  if (result) {
    const profile =
      profiles[result as keyof typeof profiles]

    return (
      <main className="min-h-screen bg-gradient-to-br from-rose-50 to-orange-50">
        <nav className="bg-white shadow-sm px-8 py-4 flex justify-between items-center">
          <Link
            href="/tools"
            className="text-lg font-semibold text-rose-700"
          >
            TherapyConnect
          </Link>

          <Link
            href="/tools"
            className="text-sm text-gray-500 hover:text-rose-600"
          >
            ← All tools
          </Link>
        </nav>

        <div className="max-w-3xl mx-auto px-8 py-10">

          <h2 className="text-2xl font-bold text-gray-800 mb-2">
            Your Stress Response Style
          </h2>

          <p className="text-gray-500 mb-8">
            This reflects your most common approach to coping with stress.
          </p>

          <div className="bg-white rounded-xl p-6 shadow-sm mb-6">

            <h3
              className="text-xl font-bold mb-4"
              style={{
                color: profile.color,
              }}
            >
              {profile.title}
            </h3>

            <p className="text-gray-600">
              {profile.description}
            </p>

          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm mb-6">

            <h3 className="font-semibold text-gray-800 mb-3">
              Understanding Your Results
            </h3>

            <p className="text-sm text-gray-600 mb-3">
              Most people use a combination of coping styles rather
              than relying on only one approach.
            </p>

            <p className="text-sm text-gray-600">
              Different situations may call for different coping
              strategies. Building flexibility in how you respond
              to stress can improve resilience and wellbeing.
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
              Retake Assessment
            </button>

            {!user && (
              <Link
                href="/signup"
                className="flex-1 bg-rose-600 text-white py-3 rounded-lg text-center hover:bg-rose-700 transition"
              >
                Save results — sign up free
              </Link>
            )}

            {user && (
              <Link
                href="/dashboard"
                className="flex-1 bg-rose-600 text-white py-3 rounded-lg text-center hover:bg-rose-700 transition"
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
    <main className="min-h-screen bg-gradient-to-br from-rose-50 to-orange-50">
      <nav className="bg-white shadow-sm px-8 py-4 flex justify-between items-center">
        <Link
          href="/tools"
          className="text-lg font-semibold text-rose-700"
        >
          TherapyConnect
        </Link>

        <Link
          href="/tools"
          className="text-sm text-gray-500 hover:text-rose-600"
        >
          ← All tools
        </Link>
      </nav>

      <div className="max-w-3xl mx-auto px-8 py-10">

        <h2 className="text-2xl font-bold text-gray-800 mb-2">
          {tool?.name || 'Stress Response Style'}
        </h2>

        <p className="text-gray-500 mb-8">
          Indicate how much you agree with each statement.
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
                    className={`flex-1 py-2 rounded-lg text-xs font-medium border transition ${
                      answers[question.id] === value
                        ? 'bg-rose-600 text-white border-rose-600'
                        : 'border-gray-200 text-gray-500 hover:border-rose-300'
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
          className="w-full mt-8 bg-rose-600 text-white py-3 rounded-lg font-medium hover:bg-rose-700 transition disabled:opacity-50"
        >
          See My Results
        </button>

      </div>
    </main>
  )
}