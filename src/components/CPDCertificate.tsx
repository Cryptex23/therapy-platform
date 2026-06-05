'use client'
import { useRef } from 'react'

export default function CPDCertificate({ course, profile, enrollment }: any) {
  const certRef = useRef<HTMLDivElement>(null)

  const completedDate = new Date(enrollment.completed_at).toLocaleDateString('en-GB', {
    day: 'numeric', month: 'long', year: 'numeric'
  })

  const handlePrint = () => {
    window.print()
  }

  return (
    <main className="min-h-screen bg-gray-100 flex flex-col items-center justify-center py-10 px-4">
      <div className="mb-6 flex gap-3 print:hidden">
        <button onClick={handlePrint}
          className="bg-teal-600 text-white px-6 py-2.5 rounded-lg font-medium hover:bg-teal-700 transition">
          🖨️ Print / Save as PDF
        </button>
        <a href={`/cpd/${course.id}`}
          className="border border-gray-200 px-6 py-2.5 rounded-lg font-medium hover:bg-gray-50 transition text-gray-600">
          ← Back to course
        </a>
      </div>

      {/* Certificate */}
      <div ref={certRef}
        className="bg-white w-full max-w-3xl shadow-xl print:shadow-none"
        style={{ aspectRatio: '1.414', padding: '60px' }}>

        {/* Border decoration */}
        <div className="w-full h-full border-4 border-teal-600 p-8 flex flex-col items-center justify-between relative">
          <div className="absolute inset-3 border border-teal-200 pointer-events-none" />

          {/* Header */}
          <div className="text-center">
            <div className="text-teal-600 text-4xl mb-2">🏆</div>
            <h1 className="text-3xl font-serif font-bold text-gray-800 tracking-wide">
              Certificate of Completion
            </h1>
            <div className="w-24 h-0.5 bg-teal-500 mx-auto mt-3" />
          </div>

          {/* Body */}
          <div className="text-center space-y-4">
            <p className="text-gray-500 text-sm uppercase tracking-widest">
              This is to certify that
            </p>
            <p className="text-4xl font-serif font-bold text-gray-800">
              {profile.full_name}
            </p>
            <p className="text-gray-500 text-sm uppercase tracking-widest">
              has successfully completed
            </p>
            <p className="text-2xl font-semibold text-teal-700 max-w-lg mx-auto leading-tight">
              {course.title}
            </p>
            <div className="flex items-center justify-center gap-6 text-sm text-gray-600">
              <span>📅 {completedDate}</span>
              <span>⏱ {course.cpd_hours} CPD hours</span>
              {course.accredited_by && (
                <span>✓ {course.accredited_by}</span>
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="w-full flex justify-between items-end">
            <div className="text-center">
              <div className="w-32 h-0.5 bg-gray-400 mb-1" />
              <p className="text-xs text-gray-400">TherapyConnect</p>
            </div>
            <div className="text-center">
              <p className="text-xs text-gray-400">Certificate ID</p>
              <p className="text-xs font-mono text-gray-500">
                TC-{enrollment.id.slice(0, 8).toUpperCase()}
              </p>
            </div>
            <div className="text-center">
              <div className="w-32 h-0.5 bg-gray-400 mb-1" />
              <p className="text-xs text-gray-400">Date of issue</p>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @media print {
          body * { visibility: hidden; }
          .print\\:shadow-none, .print\\:shadow-none * { visibility: visible; }
          .print\\:shadow-none { position: absolute; left: 0; top: 0; width: 100%; }
        }
      `}</style>
    </main>
  )
}
