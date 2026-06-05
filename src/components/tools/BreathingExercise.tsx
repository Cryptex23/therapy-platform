'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'

const exercises = {
  box: {
    name: 'Box Breathing',
    inhale: 4,
    hold1: 4,
    exhale: 4,
    hold2: 4,
    description:
      'A simple technique often used to promote calm and focus.',
  },
  calm: {
    name: 'Calm Breathing',
    inhale: 4,
    hold1: 0,
    exhale: 6,
    hold2: 0,
    description:
      'A gentle breathing pattern that encourages relaxation.',
  },
  '478': {
    name: '4-7-8 Breathing',
    inhale: 4,
    hold1: 7,
    exhale: 8,
    hold2: 0,
    description:
      'A structured breathing technique commonly used for relaxation and sleep preparation.',
  },
}

type ExerciseKey = keyof typeof exercises

export default function BreathingExercises({
  tool,
  user,
}: any) {
  const [selected, setSelected] =
    useState<ExerciseKey>('box')

  const [running, setRunning] = useState(false)
  const [phase, setPhase] = useState('Ready')
  const [countdown, setCountdown] = useState(0)
  const [circleSize, setCircleSize] = useState(180)

  const current = exercises[selected]

  useEffect(() => {
    if (!running) return

    const phases = [
      {
        label: 'Inhale',
        duration: current.inhale,
        size: 280,
      },
      ...(current.hold1 > 0
        ? [
            {
              label: 'Hold',
              duration: current.hold1,
              size: 280,
            },
          ]
        : []),
      {
        label: 'Exhale',
        duration: current.exhale,
        size: 180,
      },
      ...(current.hold2 > 0
        ? [
            {
              label: 'Hold',
              duration: current.hold2,
              size: 180,
            },
          ]
        : []),
    ]

    let phaseIndex = 0
    let remaining = phases[0].duration

    setPhase(phases[0].label)
    setCountdown(remaining)
    setCircleSize(phases[0].size)

    const timer = setInterval(() => {
      remaining--

      if (remaining <= 0) {
        phaseIndex =
          (phaseIndex + 1) % phases.length

        remaining =
          phases[phaseIndex].duration

        setPhase(phases[phaseIndex].label)
        setCircleSize(
          phases[phaseIndex].size
        )
      }

      setCountdown(remaining)
    }, 1000)

    return () => clearInterval(timer)
  }, [running, selected])

  return (
    <main className="min-h-screen bg-gradient-to-br from-cyan-50 to-blue-50">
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

      <div className="max-w-4xl mx-auto px-8 py-10">

        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">
            {tool?.name ||
              'Interactive Breathing Exercises'}
          </h2>

          <p className="text-gray-500">
            Follow the breathing guide below and
            breathe at a comfortable pace.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">

          <div className="bg-white rounded-xl shadow-sm p-6">

            <h3 className="font-semibold text-gray-800 mb-4">
              Select Exercise
            </h3>

            <div className="space-y-3">

              {Object.entries(exercises).map(
                ([key, exercise]) => (
                  <button
                    key={key}
                    onClick={() =>
                      setSelected(
                        key as ExerciseKey
                      )
                    }
                    className={`w-full text-left p-4 rounded-xl border transition ${
                      selected === key
                        ? 'bg-cyan-50 border-cyan-500'
                        : 'border-gray-200 hover:border-cyan-300'
                    }`}
                  >
                    <h4 className="font-medium text-gray-800">
                      {exercise.name}
                    </h4>

                    <p className="text-sm text-gray-500 mt-1">
                      {exercise.description}
                    </p>
                  </button>
                )
              )}

            </div>

            <div className="mt-6 flex gap-3">

              {!running ? (
                <button
                  onClick={() =>
                    setRunning(true)
                  }
                  className="flex-1 bg-cyan-600 text-white py-3 rounded-lg font-medium hover:bg-cyan-700 transition"
                >
                  Start Exercise
                </button>
              ) : (
                <button
                  onClick={() => {
                    setRunning(false)
                    setPhase('Ready')
                    setCountdown(0)
                    setCircleSize(180)
                  }}
                  className="flex-1 bg-red-500 text-white py-3 rounded-lg font-medium hover:bg-red-600 transition"
                >
                  Stop
                </button>
              )}

            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-8 flex flex-col items-center justify-center">

            <div
              className="rounded-full bg-cyan-500 transition-all duration-1000 flex items-center justify-center text-white"
              style={{
                width: `${circleSize}px`,
                height: `${circleSize}px`,
              }}
            >
              <div className="text-center">
                <div className="text-2xl font-bold">
                  {phase}
                </div>

                {running && (
                  <div className="text-lg mt-2">
                    {countdown}s
                  </div>
                )}
              </div>
            </div>

            <div className="mt-8 text-center">
              <h3 className="font-semibold text-gray-800 mb-2">
                Current Phase
              </h3>

              <p className="text-gray-600">
                {phase}
              </p>
            </div>

          </div>

        </div>

        <div className="mt-8 bg-white rounded-xl shadow-sm p-6">
          <h3 className="font-semibold text-gray-800 mb-3">
            Tips
          </h3>

          <ul className="text-sm text-gray-600 space-y-2 list-disc pl-5">
            <li>
              Sit comfortably with your feet
              on the floor.
            </li>

            <li>
              Breathe gently and avoid forcing
              your breath.
            </li>

            <li>
              If you feel light-headed, return
              to your normal breathing pattern.
            </li>

            <li>
              Focus your attention on the
              sensation of breathing.
            </li>
          </ul>
        </div>

        <div className="mt-8 flex gap-3">

          {!user && (
            <Link
              href="/signup"
              className="flex-1 bg-cyan-600 text-white py-3 rounded-lg text-center font-medium hover:bg-cyan-700 transition"
            >
              Save progress — sign up free
            </Link>
          )}

          {user && (
            <Link
              href="/dashboard"
              className="flex-1 bg-cyan-600 text-white py-3 rounded-lg text-center font-medium hover:bg-cyan-700 transition"
            >
              Back to dashboard
            </Link>
          )}

        </div>

      </div>
    </main>
  )
}