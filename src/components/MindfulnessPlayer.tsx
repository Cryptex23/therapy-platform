'use client'
import { useState, useRef, useEffect } from 'react'
import Link from 'next/link'

const SPEEDS = [0.5, 1, 1.5, 2]
const SPEED_LABELS: Record<number, string> = { 0.5: '0.5×', 1: '1×', 1.5: '1.5×', 2: '2×' }

export default function MindfulnessPlayer({
  categories,
  tracks,
  isLoggedIn,
}: {
  categories: any[]
  tracks: any[]
  isLoggedIn: boolean
}) {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [currentTrack, setCurrentTrack] = useState<any>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [speed, setSpeed] = useState(1)
  const [loop, setLoop] = useState(false)
  const [volume, setVolume] = useState(1)
  const audioRef = useRef<HTMLAudioElement>(null)

  const filteredTracks = selectedCategory
    ? tracks.filter(t => t.category_id === selectedCategory)
    : tracks

  // When track changes, load and play
  useEffect(() => {
    const audio = audioRef.current
    if (!audio || !currentTrack) return
    audio.src = currentTrack.audio_url
    audio.playbackRate = speed
    audio.loop = loop
    audio.volume = volume
    audio.load()
    audio.addEventListener('canplay', () => {
      audio.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false))
    }, { once: true })
  }, [currentTrack])

  useEffect(() => {
    if (audioRef.current) audioRef.current.playbackRate = speed
  }, [speed])

  useEffect(() => {
    if (audioRef.current) audioRef.current.loop = loop
  }, [loop])

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume
  }, [volume])

  const togglePlay = async () => {
    const audio = audioRef.current
    if (!audio) return
    if (isPlaying) {
      audio.pause()
      setIsPlaying(false)
    } else {
      try {
        await audio.play()
        setIsPlaying(true)
      } catch {
        setIsPlaying(false)
      }
    }
  }

  const selectTrack = (track: any) => {
    if (currentTrack?.id === track.id) {
      togglePlay()
      return
    }
    setCurrentTime(0)
    setDuration(0)
    setIsPlaying(false)
    setCurrentTrack(track)
  }

  const handleTimeUpdate = () => {
    if (audioRef.current) setCurrentTime(audioRef.current.currentTime)
  }

  const handleLoadedMetadata = () => {
    if (audioRef.current) setDuration(audioRef.current.duration)
  }

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const t = parseFloat(e.target.value)
    setCurrentTime(t)
    if (audioRef.current) audioRef.current.currentTime = t
  }

  const handleEnded = () => {
    if (!loop) {
      const idx = filteredTracks.findIndex(t => t.id === currentTrack?.id)
      if (idx < filteredTracks.length - 1) {
        selectTrack(filteredTracks[idx + 1])
      } else {
        setIsPlaying(false)
      }
    }
  }

  const fmt = (s: number) => {
    if (!s || isNaN(s)) return '0:00'
    const m = Math.floor(s / 60)
    const sec = Math.floor(s % 60)
    return `${m}:${sec.toString().padStart(2, '0')}`
  }

  return (
    <main className="min-h-screen" style={{
      background: 'linear-gradient(135deg, #0f1923 0%, #1a2d3a 40%, #0d2233 100%)',
      fontFamily: "'Georgia', serif",
    }}>
      {/* Nav */}
      <nav style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '20px 40px', borderBottom: '1px solid rgba(255,255,255,0.08)'
      }}>
        <Link href="/" style={{ color: '#7ecec4', fontFamily: 'Georgia, serif', fontSize: '18px', textDecoration: 'none', fontWeight: 'bold' }}>
          TherapyConnect
        </Link>
        <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
          <Link href="/tools" style={{ color: 'rgba(255,255,255,0.5)', fontSize: '14px', textDecoration: 'none' }}>
            Wellbeing tools
          </Link>
          {isLoggedIn ? (
            <Link href="/dashboard" style={{
              fontSize: '14px', textDecoration: 'none',
              background: '#7ecec4', padding: '8px 18px', borderRadius: '20px', color: '#0f1923', fontWeight: '600'
            }}>
              Dashboard
            </Link>
          ) : (
            <Link href="/signup" style={{
              fontSize: '14px', textDecoration: 'none',
              background: '#7ecec4', padding: '8px 18px', borderRadius: '20px', color: '#0f1923', fontWeight: '600'
            }}>
              Sign up free
            </Link>
          )}
        </div>
      </nav>

      <div style={{ maxWidth: '900px', margin: '0 auto', padding: '48px 24px' }}>

        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '48px' }}>
          <p style={{ color: '#7ecec4', fontSize: '12px', letterSpacing: '3px', textTransform: 'uppercase', marginBottom: '12px' }}>
            Mindfulness & Meditation
          </p>
          <h1 style={{ color: 'white', fontSize: '42px', fontWeight: 'normal', margin: '0 0 12px', lineHeight: '1.2' }}>
            Find your calm
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: '16px', margin: 0 }}>
            Free to listen — no account needed
          </p>
        </div>

        {/* Category filter */}
        {categories.length > 0 && (
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', justifyContent: 'center', marginBottom: '36px' }}>
            <button
              type="button"
              onClick={() => setSelectedCategory(null)}
              style={{
                padding: '8px 20px', borderRadius: '20px', fontSize: '13px', cursor: 'pointer',
                border: selectedCategory === null ? 'none' : '1px solid rgba(255,255,255,0.2)',
                background: selectedCategory === null ? '#7ecec4' : 'transparent',
                color: selectedCategory === null ? '#0f1923' : 'rgba(255,255,255,0.6)',
                fontWeight: selectedCategory === null ? '600' : '400',
                transition: 'all 0.2s',
              }}>
              All
            </button>
            {categories.map(cat => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                style={{
                  padding: '8px 20px', borderRadius: '20px', fontSize: '13px', cursor: 'pointer',
                  border: selectedCategory === cat.id ? 'none' : '1px solid rgba(255,255,255,0.2)',
                  background: selectedCategory === cat.id ? '#7ecec4' : 'transparent',
                  color: selectedCategory === cat.id ? '#0f1923' : 'rgba(255,255,255,0.6)',
                  fontWeight: selectedCategory === cat.id ? '600' : '400',
                  transition: 'all 0.2s',
                }}>
                {cat.name}
              </button>
            ))}
          </div>
        )}

        {/* Track list */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', marginBottom: '32px' }}>
          {filteredTracks.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px', color: 'rgba(255,255,255,0.3)' }}>
              No tracks available yet
            </div>
          ) : filteredTracks.map((track) => {
            const isActive = currentTrack?.id === track.id
            return (
              <button
                key={track.id}
                type="button"
                onClick={() => selectTrack(track)}
                style={{
                  display: 'flex', alignItems: 'center', gap: '16px',
                  padding: '16px 20px', borderRadius: '12px', cursor: 'pointer',
                  border: 'none', textAlign: 'left', transition: 'all 0.2s',
                  background: isActive ? 'rgba(126,206,196,0.15)' : 'rgba(255,255,255,0.03)',
                  borderLeft: isActive ? '3px solid #7ecec4' : '3px solid transparent',
                }}>
                <div style={{
                  width: '36px', height: '36px', borderRadius: '50%', flexShrink: 0,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  background: isActive ? '#7ecec4' : 'rgba(255,255,255,0.1)',
                  color: isActive ? '#0f1923' : 'rgba(255,255,255,0.5)',
                  fontSize: '14px',
                }}>
                  {isActive && isPlaying ? '⏸' : '▶'}
                </div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{
                    margin: 0, color: isActive ? '#7ecec4' : 'white',
                    fontSize: '15px', fontWeight: isActive ? '600' : '400',
                    whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'
                  }}>
                    {track.title}
                  </p>
                  {track.description && (
                    <p style={{
                      margin: '2px 0 0', color: 'rgba(255,255,255,0.4)',
                      fontSize: '12px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'
                    }}>
                      {track.description}
                    </p>
                  )}
                </div>

                {track.duration_seconds && (
                  <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: '12px', flexShrink: 0 }}>
                    {fmt(track.duration_seconds)}
                  </span>
                )}
              </button>
            )
          })}
        </div>

        {/* Bottom padding for fixed player */}
        {currentTrack && <div style={{ height: '110px' }} />}
      </div>

      {/* Player bar */}
      {currentTrack && (
        <div style={{
          position: 'fixed', bottom: 0, left: 0, right: 0,
          background: 'rgba(15,25,35,0.97)', backdropFilter: 'blur(20px)',
          borderTop: '1px solid rgba(126,206,196,0.2)',
          padding: '16px 24px',
        }}>
          <audio
            ref={audioRef}
            onTimeUpdate={handleTimeUpdate}
            onLoadedMetadata={handleLoadedMetadata}
            onEnded={handleEnded}
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
          />

          <div style={{ maxWidth: '900px', margin: '0 auto' }}>
            {/* Progress bar */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
              <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: '11px', minWidth: '32px' }}>
                {fmt(currentTime)}
              </span>
              <input
                type="range" min={0} max={duration || 0} value={currentTime}
                onChange={handleSeek}
                style={{ flex: 1, accentColor: '#7ecec4', cursor: 'pointer', height: '3px' }}
              />
              <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: '11px', minWidth: '32px', textAlign: 'right' }}>
                {fmt(duration)}
              </span>
            </div>

            {/* Controls */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
              <div style={{ flex: 1, minWidth: '120px' }}>
                <p style={{ margin: 0, color: 'white', fontSize: '14px', fontWeight: '600' }}>
                  {currentTrack.title}
                </p>
                <p style={{ margin: 0, color: 'rgba(255,255,255,0.4)', fontSize: '11px' }}>
                  {categories.find(c => c.id === currentTrack.category_id)?.name || ''}
                </p>
              </div>

              {/* Play/pause */}
              <button
                type="button"
                onClick={togglePlay}
                style={{
                  width: '44px', height: '44px', borderRadius: '50%',
                  background: '#7ecec4', border: 'none', cursor: 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '18px', color: '#0f1923', flexShrink: 0,
                }}>
                {isPlaying ? '⏸' : '▶'}
              </button>

              {/* Speed */}
              <div style={{ display: 'flex', gap: '4px' }}>
                {SPEEDS.map(s => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSpeed(s)}
                    style={{
                      padding: '4px 8px', borderRadius: '6px', fontSize: '11px',
                      border: speed === s ? 'none' : '1px solid rgba(255,255,255,0.15)',
                      background: speed === s ? '#7ecec4' : 'transparent',
                      color: speed === s ? '#0f1923' : 'rgba(255,255,255,0.5)',
                      cursor: 'pointer', fontWeight: speed === s ? '700' : '400',
                    }}>
                    {SPEED_LABELS[s]}
                  </button>
                ))}
              </div>

              {/* Loop */}
              <button
                type="button"
                onClick={() => setLoop(!loop)}
                style={{
                  padding: '4px 10px', borderRadius: '6px', fontSize: '11px',
                  border: loop ? 'none' : '1px solid rgba(255,255,255,0.15)',
                  background: loop ? '#7ecec4' : 'transparent',
                  color: loop ? '#0f1923' : 'rgba(255,255,255,0.5)',
                  cursor: 'pointer',
                }}>
                🔁 Loop
              </button>

              {/* Volume */}
              <input
                type="range" min={0} max={1} step={0.05} value={volume}
                onChange={e => setVolume(parseFloat(e.target.value))}
                style={{ width: '70px', accentColor: '#7ecec4', cursor: 'pointer' }}
                title="Volume"
              />
            </div>
          </div>
        </div>
      )}
    </main>
  )
}
