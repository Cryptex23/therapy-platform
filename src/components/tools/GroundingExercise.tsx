'use client'

import { useState } from 'react'
import Link from 'next/link'

const steps = [
  {
    number: 5,
    title: '5 Things You Can See',
    description:
      'Look around and identify five things you can see right now.',
    placeholder:
      'Example: A lamp, a window, a notebook, a plant, a cup',
  },
  {
    number: 4,
    title: '4 Things You Can Feel',
    description:
      'Notice four things you can physically feel.',
    placeholder:
      'Example: My feet on the floor, my shirt, the chair beneath me...',
  },
  {
    number: 3,
    title: '3 Things You Can Hear',
    description:
      'Identify three sounds you can hear.',
    placeholder:
      'Example: Air conditioner, birds, keyboard typing',
  },
  {
    number: 2,
    title: '2 Things You Can Smell',
    description:
      'Notice two scents around you.',
    placeholder:
      'Example: Coffee, fresh air',
  },
  {
    number: 1,
    title: '1 Thing You Can Taste',
    description:
      'Notice one thing you can taste.',
    placeholder:
      'Example: Mint, toothpaste, coffee',
  },
]

export default function GroundingExercises54321({
  tool,
  user,
}: any) {
  const [step, setStep] = useState(0)
  const [completed, setCompleted] = useState(false)

  const [responses, setResponses] = useState<
    Record<number, string>
  >({})

  const currentStep = steps[step]

  const saveResponse = (value: string) => {
    setResponses(prev => ({
      ...prev,
      [currentStep.number]: value,
    }))
  }

  const nextStep = () => {
    if (step === steps.length - 1) {
      setCompleted(true)
      return
    }

    setStep(prev => prev + 1)
  }

  const previousStep = () => {
    if (step > 0) {
      setStep(prev => prev - 1)
    }
  }

  if (completed) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-green-50 to-teal-50">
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
            Grounding Exercise Complete
          </h2>

          <p className="text-gray-500 mb-8">
            You've completed the 5-4-3-2-1 grounding exercise.
          </p>

          <div className="space-y-4">

            {steps.map(item => (
              <div
                key={item.number}
                className="bg-white rounded-xl p-5 shadow-sm"
              >
                <h3 className="font-semibold text-gray-800 mb-2">
                  {item.title}
                </h3>

                <p className="text-sm text-gray-600 whitespace-pre-wrap">
                  {responses[item.number]}
                </p>
              </div>
            ))}

          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm mt-6">
            <h3 className="font-semibold text-gray-800 mb-3">
              Reflection
            </h3>

            <p className="text-sm text-gray-600">
              Grounding exercises help bring attention
              back to the present moment by focusing
              on your immediate surroundings and senses.
            </p>
          </div>

          <div className="flex gap-3 mt-8">

            <button
              onClick={() => {
                setCompleted(false)
                setStep(0)
                setResponses({})
              }}
              className="flex-1 border border-gray-200 py-3 rounded-lg text-sm hover:bg-gray-50 transition"
            >
              Repeat Exercise
            </button>

            {!user && (
              <Link
                href="/signup"
                className="flex-1 bg-teal-600 text-white py-3 rounded-lg text-center font-medium hover:bg-teal-700 transition"
              >
                Save progress — sign up free
              </Link>
            )}

            {user && (
              <Link
                href="/dashboard"
                className="flex-1 bg-teal-600 text-white py-3 rounded-lg text-center font-medium hover:bg-teal-700 transition"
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
    <main className="min-h-screen bg-gradient-to-br from-green-50 to-teal-50">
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

        <div className="mb-8">

          <h2 className="text-2xl font-bold text-gray-800 mb-2">
            {tool?.name ||
              '5-4-3-2-1 Grounding Exercise'}
          </h2>

          <p className="text-gray-500 mb-4">
            Use your senses to reconnect with the
            present moment.
          </p>

          <div className="flex gap-2 mb-4">
            {steps.map((_, index) => (
              <div
                key={index}
                className={`h-2 flex-1 rounded-full ${
                  index <= step
                    ? 'bg-teal-500'
                    : 'bg-gray-200'
                }`}
              />
            ))}
          </div>

          <p className="text-xs text-gray-400">
            Step {step + 1} of {steps.length}
          </p>

        </div>

        <div className="bg-white rounded-xl shadow-sm p-8">

          <div className="flex items-center justify-center mb-6">
            <div className="w-20 h-20 rounded-full bg-teal-100 flex items-center justify-center">
              <span className="text-3xl font-bold text-teal-700">
                {currentStep.number}
              </span>
            </div>
          </div>

          <h3 className="text-xl font-semibold text-center text-gray-800 mb-3">
            {currentStep.title}
          </h3>

          <p className="text-center text-gray-500 mb-6">
            {currentStep.description}
          </p>

          <textarea
            rows={6}
            value={
              responses[currentStep.number] || ''
            }
            onChange={(e) =>
              saveResponse(e.target.value)
            }
            placeholder={currentStep.placeholder}
            className="w-full border border-gray-200 rounded-lg p-4 text-sm"
          />

        </div>

        <div className="flex gap-3 mt-8">

          {step > 0 && (
            <button
              onClick={previousStep}
              className="flex-1 border border-gray-200 py-3 rounded-lg text-sm hover:bg-gray-50 transition"
            >
              ← Back
            </button>
          )}

          <button
            onClick={nextStep}
            disabled={
              !responses[currentStep.number]?.trim()
            }
            className="flex-1 bg-teal-600 text-white py-3 rounded-lg font-medium hover:bg-teal-700 transition disabled:opacity-50"
          >
            {step === steps.length - 1
              ? 'Complete Exercise'
              : 'Next →'}
          </button>

        </div>

      </div>
    </main>
  )
}