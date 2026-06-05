'use client'
import { useState, useEffect } from 'react'

export default function VideoRoom({
  roomUrl,
  isHost,
  displayName,
  onLeave,
}: {
  roomUrl: string
  isHost: boolean
  displayName: string
  onLeave: () => void
}) {
  const [joined, setJoined] = useState(false)

  const url = new URL(isHost ? roomUrl.replace('/room/', '/room/') : roomUrl)
  url.searchParams.set('displayName', displayName)
  url.searchParams.set('background', 'off')
  url.searchParams.set('skipMediaPermissionPrompt', 'off')
  url.searchParams.set('minimal', 'off')

  if (!joined) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-900 px-4">
        <div className="bg-white rounded-2xl p-8 max-w-md w-full text-center shadow-xl">
          <div className="w-16 h-16 bg-teal-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-3xl">🎥</span>
          </div>
          <h2 className="text-xl font-bold text-gray-800 mb-2">Ready to join?</h2>
          <p className="text-gray-500 text-sm mb-6">
            You'll join as <span className="font-medium">{displayName}</span>.
            Make sure your camera and microphone are ready.
          </p>
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mb-6 text-left">
            <p className="text-xs text-amber-700 font-medium mb-1">Privacy notice</p>
            <p className="text-xs text-amber-600">
              This session is not recorded. Video and audio are ephemeral —
              nothing is stored after the session ends.
            </p>
          </div>
          <button
            onClick={() => setJoined(true)}
            className="w-full bg-teal-600 text-white py-3 rounded-xl font-medium hover:bg-teal-700 transition">
            Join session
          </button>
          <button
            onClick={onLeave}
            className="mt-3 w-full border border-gray-200 py-2.5 rounded-xl text-sm text-gray-500 hover:bg-gray-50 transition">
            Go back
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="relative w-full h-screen bg-gray-900">
      <iframe
        src={url.toString()}
        allow="camera; microphone; fullscreen; speaker; display-capture; compute-pressure"
        className="w-full h-full border-0"
        title="Therapy session video call"
      />
      <button
        onClick={onLeave}
        className="absolute top-4 right-4 bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-red-700 transition z-10">
        Leave session
      </button>
    </div>
  )
}