'use client'
import { useState } from 'react'
import Link from 'next/link'

const questions = [
  { id: 1, text: 'I see myself as someone who is talkative', trait: 'E', reverse: false },
  { id: 2, text: 'I see myself as someone who tends to find fault with others', trait: 'A', reverse: true },
  { id: 3, text: 'I see myself as someone who does a thorough job', trait: 'C', reverse: false },
  { id: 4, text: 'I see myself as someone who is depressed, blue', trait: 'N', reverse: false },
  { id: 5, text: 'I see myself as someone who is original, comes up with new ideas', trait: 'O', reverse: false },
  { id: 6, text: 'I see myself as someone who is reserved', trait: 'E', reverse: true },
  { id: 7, text: 'I see myself as someone who is helpful and unselfish with others', trait: 'A', reverse: false },
  { id: 8, text: 'I see myself as someone who can be somewhat careless', trait: 'C', reverse: true },
  { id: 9, text: 'I see myself as someone who is relaxed, handles stress well', trait: 'N', reverse: true },
  { id: 10, text: 'I see myself as someone who is curious about many different things', trait: 'O', reverse: false },
  { id: 11, text: 'I see myself as someone who is full of energy', trait: 'E', reverse: false },
  { id: 12, text: 'I see myself as someone who starts quarrels with others', trait: 'A', reverse: true },
  { id: 13, text: 'I see myself as someone who is a reliable worker', trait: 'C', reverse: false },
  { id: 14, text: 'I see myself as someone who can be tense', trait: 'N', reverse: false },
  { id: 15, text: 'I see myself as someone who is ingenious, a deep thinker', trait: 'O', reverse: false },
  { id: 16, text: 'I see myself as someone who generates a lot of enthusiasm', trait: 'E', reverse: false },
  { id: 17, text: 'I see myself as someone who has a forgiving nature', trait: 'A', reverse: false },
  { id: 18, text: 'I see myself as someone who tends to be disorganised', trait: 'C', reverse: true },
  { id: 19, text: 'I see myself as someone who worries a lot', trait: 'N', reverse: false },
  { id: 20, text: 'I see myself as someone who has an active imagination', trait: 'O', reverse: false },
  { id: 21, text: 'I see myself as someone who tends to be quiet', trait: 'E', reverse: true },
  { id: 22, text: 'I see myself as someone who is generally trusting', trait: 'A', reverse: false },
  { id: 23, text: 'I see myself as someone who tends to be lazy', trait: 'C', reverse: true },
  { id: 24, text: 'I see myself as someone who is emotionally stable, not easily upset', trait: 'N', reverse: true },
  { id: 25, text: 'I see myself as someone who is inventive', trait: 'O', reverse: false },
  { id: 26, text: 'I see myself as someone who has an assertive personality', trait: 'E', reverse: false },
  { id: 27, text: 'I see myself as someone who can be cold and aloof', trait: 'A', reverse: true },
  { id: 28, text: 'I see myself as someone who perseveres until the task is finished', trait: 'C', reverse: false },
  { id: 29, text: 'I see myself as someone who can be moody', trait: 'N', reverse: false },
  { id: 30, text: 'I see myself as someone who values artistic, aesthetic experiences', trait: 'O', reverse: false },
  { id: 31, text: 'I see myself as someone who is sometimes shy, inhibited', trait: 'E', reverse: true },
  { id: 32, text: 'I see myself as someone who is considerate and kind to almost everyone', trait: 'A', reverse: false },
  { id: 33, text: 'I see myself as someone who does things efficiently', trait: 'C', reverse: false },
  { id: 34, text: 'I see myself as someone who remains calm in tense situations', trait: 'N', reverse: true },
  { id: 35, text: 'I see myself as someone who prefers work that is routine', trait: 'O', reverse: true },
  { id: 36, text: 'I see myself as someone who is outgoing, sociable', trait: 'E', reverse: false },
  { id: 37, text: 'I see myself as someone who is sometimes rude to others', trait: 'A', reverse: true },
  { id: 38, text: 'I see myself as someone who makes plans and follows through with them', trait: 'C', reverse: false },
  { id: 39, text: 'I see myself as someone who gets nervous easily', trait: 'N', reverse: false },
  { id: 40, text: 'I see myself as someone who likes to reflect, play with ideas', trait: 'O', reverse: false },
  { id: 41, text: 'I see myself as someone who has few artistic interests', trait: 'O', reverse: true },
  { id: 42, text: 'I see myself as someone who likes to cooperate with others', trait: 'A', reverse: false },
  { id: 43, text: 'I see myself as someone who is easily distracted', trait: 'C', reverse: true },
  { id: 44, text: 'I see myself as someone who is sophisticated in art, music, or literature', trait: 'O', reverse: false },
]

const traits = {
  O: { name: 'Openness', color: '#8b5cf6', description: 'Openness to experience reflects creativity, curiosity, and appreciation for art, emotion, adventure, and variety of experience.' },
  C: { name: 'Conscientiousness', color: '#0d9488', description: 'Conscientiousness reflects self-discipline, organisation, and goal-directed behaviour.' },
  E: { name: 'Extraversion', color: '#f59e0b', description: 'Extraversion reflects sociability, assertiveness, positive emotions, and the tendency to seek stimulation in others.' },
  A: { name: 'Agreeableness', color: '#10b981', description: 'Agreeableness reflects cooperation, trust, and concern for social harmony.' },
  N: { name: 'Neuroticism', color: '#ef4444', description: 'Neuroticism reflects the tendency to experience negative emotions like anxiety, anger, or depression.' },
}

const LABELS = ['Strongly disagree', 'Disagree', 'Neutral', 'Agree', 'Strongly agree']
const QUESTIONS_PER_PAGE = 10

export default function BigFiveTest({ tool, user, profile }: any) {
  const [answers, setAnswers] = useState<Record<number, number>>({})
  const [page, setPage] = useState(0)
  const [result, setResult] = useState<Record<string, number> | null>(null)

  const totalPages = Math.ceil(questions.length / QUESTIONS_PER_PAGE)
  const pageQuestions = questions.slice(page * QUESTIONS_PER_PAGE, (page + 1) * QUESTIONS_PER_PAGE)
  const answered = pageQuestions.filter(q => answers[q.id] !== undefined).length
  const allAnswered = answered === pageQuestions.length

  const calculateResults = () => {
    const scores: Record<string, number[]> = { O: [], C: [], E: [], A: [], N: [] }
    questions.forEach(q => {
      const raw = answers[q.id]
      if (raw === undefined) return
      const score = q.reverse ? 6 - raw : raw
      scores[q.trait].push(score)
    })
    const result: Record<string, number> = {}
    Object.entries(scores).forEach(([trait, vals]) => {
      result[trait] = vals.length > 0
        ? Math.round((vals.reduce((a, b) => a + b, 0) / (vals.length * 5)) * 100)
        : 50
    })
    setResult(result)
  }

  const getLevel = (score: number) => {
    if (score >= 70) return 'High'
    if (score >= 40) return 'Average'
    return 'Low'
  }

  const interpretations: Record<string, Record<string, string>> = {
    O: {
      High: 'You are highly creative, curious, and open to new experiences. You enjoy exploring ideas and appreciate art and culture.',
      Average: 'You have a balanced approach — open to new experiences when relevant but also appreciating routine and familiarity.',
      Low: 'You tend to prefer the familiar and practical over novelty. You are grounded and conventional in your approach.',
    },
    C: {
      High: 'You are highly organised, disciplined, and goal-oriented. You plan ahead and follow through on commitments.',
      Average: 'You balance organisation with flexibility — responsible when needed but not rigidly structured.',
      Low: 'You tend to be spontaneous and flexible. You may struggle with structure but adapt well to change.',
    },
    E: {
      High: 'You are highly sociable, energetic, and enthusiastic. You gain energy from social interaction and enjoy being around others.',
      Average: 'You enjoy social situations but also value alone time. You are comfortable in both settings.',
      Low: 'You tend to be more reserved and introspective. You prefer quieter environments and find large social situations draining.',
    },
    A: {
      High: 'You are highly cooperative, empathetic, and concerned with social harmony. You prioritise others\' needs.',
      Average: 'You balance cooperation with assertiveness. You are generally pleasant but can stand your ground.',
      Low: 'You tend to prioritise your own interests and can be direct or challenging. You value honesty over diplomacy.',
    },
    N: {
      High: 'You experience emotional ups and downs more intensely. You are sensitive and may feel stress or anxiety more acutely.',
      Average: 'You experience normal emotional fluctuations. You cope reasonably well with stress.',
      Low: 'You are emotionally stable and resilient. You handle stress calmly and don\'t tend to dwell on negative emotions.',
    },
  }

  if (result) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50">
        <nav className="bg-white shadow-sm px-8 py-4 flex justify-between items-center">
          <Link href="/tools" className="text-lg font-semibold text-teal-700">TherapyConnect</Link>
          <Link href="/tools" className="text-sm text-gray-500 hover:text-teal-600">← All tools</Link>
        </nav>
        <div className="max-w-3xl mx-auto px-8 py-10">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Your Big Five results</h2>
          <p className="text-gray-500 mb-8">Based on the TIPI (Ten-Item Personality Inventory) model</p>

          <div className="space-y-5 mb-8">
            {Object.entries(traits).map(([key, trait]) => {
              const score = result[key]
              const level = getLevel(score)
              return (
                <div key={key} className="bg-white rounded-xl p-5 shadow-sm">
                  <div className="flex justify-between items-center mb-2">
                    <div>
                      <h3 className="font-semibold text-gray-800">{trait.name}</h3>
                      <span className="text-xs text-gray-500">{level}</span>
                    </div>
                    <span className="text-2xl font-bold" style={{ color: trait.color }}>{score}%</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-3 mb-3">
                    <div className="h-3 rounded-full transition-all duration-1000"
                      style={{ width: `${score}%`, backgroundColor: trait.color }} />
                  </div>
                  <p className="text-sm text-gray-600">{interpretations[key][level]}</p>
                </div>
              )
            })}
          </div>

          <div className="bg-white rounded-xl p-5 shadow-sm mb-6">
            <h3 className="font-semibold text-gray-800 mb-3">What does this mean?</h3>
            <p className="text-sm text-gray-600 mb-3">
              The Big Five (OCEAN) model is the most scientifically validated framework for understanding personality.
              These traits are relatively stable across your lifetime and influence how you think, feel, and behave.
            </p>
            <p className="text-xs text-gray-400">
              Note: These results are for self-reflection purposes. No personality type is better or worse than another.
              For clinical assessment, speak with a qualified psychologist.
            </p>
          </div>

          <div className="flex gap-3">
            <button onClick={() => { setResult(null); setAnswers({}); setPage(0) }}
              className="flex-1 border border-gray-200 py-2.5 rounded-lg text-sm hover:bg-gray-50 transition">
              Retake test
            </button>
            {!user && (
              <Link href="/signup"
                className="flex-1 bg-teal-600 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-teal-700 transition text-center">
                Save results — sign up free
              </Link>
            )}
            {user && (
              <Link href="/dashboard"
                className="flex-1 bg-teal-600 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-teal-700 transition text-center">
                Back to dashboard
              </Link>
            )}
          </div>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50">
      <nav className="bg-white shadow-sm px-8 py-4 flex justify-between items-center">
        <Link href="/tools" className="text-lg font-semibold text-teal-700">TherapyConnect</Link>
        <Link href="/tools" className="text-sm text-gray-500 hover:text-teal-600">← All tools</Link>
      </nav>
      <div className="max-w-2xl mx-auto px-8 py-10">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">{tool.name}</h2>
          <p className="text-gray-500 mb-4">{tool.description}</p>
          <div className="flex gap-2 mb-4">
            {Array.from({ length: totalPages }, (_, i) => (
              <div key={i} className={`h-1.5 flex-1 rounded-full ${i <= page ? 'bg-purple-500' : 'bg-gray-200'}`} />
            ))}
          </div>
          <p className="text-xs text-gray-400">
            Page {page + 1} of {totalPages} · {Object.keys(answers).length}/{questions.length} answered
          </p>
        </div>

        <div className="space-y-6 mb-8">
          {pageQuestions.map(q => (
            <div key={q.id} className="bg-white rounded-xl p-5 shadow-sm">
              <p className="text-sm font-medium text-gray-700 mb-4">{q.text}</p>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map(val => (
                  <button key={val} onClick={() => setAnswers(a => ({ ...a, [q.id]: val }))}
                    className={`flex-1 py-2 rounded-lg text-xs font-medium border transition ${
                      answers[q.id] === val
                        ? 'bg-purple-600 text-white border-purple-600'
                        : 'border-gray-200 text-gray-500 hover:border-purple-300'
                    }`}>
                    {val}
                  </button>
                ))}
              </div>
              <div className="flex justify-between mt-1">
                <span className="text-xs text-gray-400">Strongly disagree</span>
                <span className="text-xs text-gray-400">Strongly agree</span>
              </div>
            </div>
          ))}
        </div>

        <div className="flex gap-3">
          {page > 0 && (
            <button onClick={() => setPage(p => p - 1)}
              className="flex-1 border border-gray-200 py-3 rounded-lg text-sm hover:bg-gray-50 transition">
              ← Back
            </button>
          )}
          {page < totalPages - 1 ? (
            <button onClick={() => setPage(p => p + 1)} disabled={!allAnswered}
              className="flex-1 bg-purple-600 text-white py-3 rounded-lg font-medium hover:bg-purple-700 transition disabled:opacity-50">
              Next →
            </button>
          ) : (
            <button onClick={calculateResults} disabled={Object.keys(answers).length < questions.length}
              className="flex-1 bg-purple-600 text-white py-3 rounded-lg font-medium hover:bg-purple-700 transition disabled:opacity-50">
              See my results
            </button>
          )}
        </div>
      </div>
    </main>
  )
}
