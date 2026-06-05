'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import NavBar from '@/components/NavBar'

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

type AvailSlot = {
  day_of_week: number
  start_time: string
  end_time: string
  index: number
}

type Override = {
  id?: string
  date: string
  override_type: 'available' | 'unavailable' | 'unavailable_block'
  start_time?: string
  end_time?: string
  reason?: string
}

export default function AvailabilityForm({
  userId,
  availability,
  overrides = [],
  isAdmin,
}: {
  userId: string
  availability: any[]
  overrides?: any[]
  isAdmin?: boolean
}) {
  const [activeTab, setActiveTab] = useState<'weekly' | 'dates'>('weekly')

  // Weekly schedule state
  const [slots, setSlots] = useState<AvailSlot[]>(
    availability.map((a, i) => ({
      day_of_week: a.day_of_week,
      start_time: a.start_time.slice(0, 5),
      end_time: a.end_time.slice(0, 5),
      index: i,
    }))
  )
  const [savingWeekly, setSavingWeekly] = useState(false)
  const [savedWeekly, setSavedWeekly] = useState(false)
  const [weeklyError, setWeeklyError] = useState('')

  // Date overrides state
  const [overrideList, setOverrideList] = useState<Override[]>(
    overrides.map(o => ({
      id: o.id,
      date: o.date,
      override_type: o.override_type,
      start_time: o.start_time?.slice(0, 5) || '09:00',
      end_time: o.end_time?.slice(0, 5) || '17:00',
      reason: o.reason || '',
    }))
  )
  const [showAddOverride, setShowAddOverride] = useState(false)
    const [newOverride, setNewOverride] = useState<Override>({
    date: '',
    override_type: 'unavailable',
    start_time: '09:00',
    end_time: '17:00',
    reason: '',
    })
  const [savingOverride, setSavingOverride] = useState(false)

  // Weekly slot helpers
  const nextIndex = () => Math.max(-1, ...slots.map(s => s.index)) + 1

  const addSlot = (day: number) => {
    setSlots(s => [...s, { day_of_week: day, start_time: '09:00', end_time: '17:00', index: nextIndex() }])
  }

  const removeSlot = (index: number) => {
    setSlots(s => s.filter(slot => slot.index !== index))
  }

  const updateSlot = (index: number, field: 'start_time' | 'end_time', value: string) => {
    setSlots(s => s.map(slot => slot.index === index ? { ...slot, [field]: value } : slot))
  }

  const validateWeekly = () => {
    for (const slot of slots) {
      const [sh, sm] = slot.start_time.split(':').map(Number)
      const [eh, em] = slot.end_time.split(':').map(Number)
      if (sh * 60 + sm >= eh * 60 + em) {
        setWeeklyError(`End time must be after start time on ${DAYS[slot.day_of_week]}`)
        return false
      }
    }
    for (const day of [0, 1, 2, 3, 4, 5, 6]) {
      const daySlots = slots
        .filter(s => s.day_of_week === day)
        .sort((a, b) => a.start_time.localeCompare(b.start_time))
      for (let i = 0; i < daySlots.length - 1; i++) {
        if (daySlots[i].end_time > daySlots[i + 1].start_time) {
          setWeeklyError(`Time blocks overlap on ${DAYS[day]}`)
          return false
        }
      }
    }
    return true
  }

  const saveWeekly = async () => {
    setWeeklyError('')
    if (!validateWeekly()) return
    setSavingWeekly(true)
    const supabase = createClient()
    await supabase.from('availability').delete().eq('therapist_id', userId)
    if (slots.length > 0) {
      const { error } = await supabase.from('availability').insert(
        slots.map(s => ({
          therapist_id: userId,
          day_of_week: s.day_of_week,
          start_time: s.start_time,
          end_time: s.end_time,
        }))
      )
      if (error) { setWeeklyError('Failed to save. Please try again.'); setSavingWeekly(false); return }
    }
    setSavedWeekly(true)
    setSavingWeekly(false)
    setTimeout(() => setSavedWeekly(false), 3000)
  }

  const addOverride = async () => {
    if (!newOverride.date) return
    setSavingOverride(true)
    const supabase = createClient()
    const { data, error } = await supabase
      .from('availability_overrides')
      .insert({
        therapist_id: userId,
        date: newOverride.date,
        override_type: newOverride.override_type,
        start_time: newOverride.override_type === 'available' ? newOverride.start_time : null,
        end_time: newOverride.override_type === 'available' ? newOverride.end_time : null,
        reason: newOverride.reason || null,
      })
      .select()
      .single()

    if (!error && data) {
      setOverrideList(l => [...l, {
        id: data.id,
        date: data.date,
        override_type: data.override_type,
        start_time: data.start_time?.slice(0, 5) || '09:00',
        end_time: data.end_time?.slice(0, 5) || '17:00',
        reason: data.reason || '',
      }].sort((a, b) => a.date.localeCompare(b.date)))
      setNewOverride({ date: '', override_type: 'unavailable', start_time: '09:00', end_time: '17:00', reason: '' })
      setShowAddOverride(false)
    }
    setSavingOverride(false)
  }

  const removeOverride = async (id: string) => {
    const supabase = createClient()
    await supabase.from('availability_overrides').delete().eq('id', id)
    setOverrideList(l => l.filter(o => o.id !== id))
  }

  const today = new Date().toISOString().split('T')[0]

  return (
    <main className="min-h-screen bg-gray-50">
      <NavBar role="therapist" isAdmin={isAdmin} />
      <div className="max-w-2xl mx-auto px-8 py-10">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">My availability</h2>
        <p className="text-gray-500 mb-6">
          Set your weekly schedule and manage exceptions for specific dates.
        </p>

        {/* Tabs */}
        <div className="flex rounded-xl overflow-hidden border border-gray-200 mb-6">
          <button
            onClick={() => setActiveTab('weekly')}
            className={`flex-1 py-2.5 text-sm font-medium transition ${
              activeTab === 'weekly' ? 'bg-teal-600 text-white' : 'text-gray-500 hover:bg-gray-50'
            }`}>
            Weekly schedule
          </button>
          <button
            onClick={() => setActiveTab('dates')}
            className={`flex-1 py-2.5 text-sm font-medium transition ${
              activeTab === 'dates' ? 'bg-teal-600 text-white' : 'text-gray-500 hover:bg-gray-50'
            }`}>
            Date exceptions ({overrideList.length})
          </button>
        </div>

        {/* Weekly schedule tab */}
        {activeTab === 'weekly' && (
          <>
            <p className="text-xs text-gray-400 mb-4">
              This is your default recurring weekly schedule. Add exceptions for specific dates in the Date exceptions tab.
            </p>
            <div className="space-y-4 mb-6">
              {DAYS.map((day, dow) => {
                const daySlots = slots
                  .filter(s => s.day_of_week === dow)
                  .sort((a, b) => a.start_time.localeCompare(b.start_time))
                return (
                  <div key={day} className="bg-white rounded-xl p-4 shadow-sm">
                    <div className="flex justify-between items-center mb-3">
                      <h3 className="font-medium text-gray-700">{day}</h3>
                      <button onClick={() => addSlot(dow)}
                        className="text-xs text-teal-600 border border-teal-200 px-3 py-1 rounded-lg hover:bg-teal-50 transition">
                        + Add block
                      </button>
                    </div>
                    {daySlots.length === 0 ? (
                      <p className="text-sm text-gray-400">Not available</p>
                    ) : (
                      <div className="space-y-2">
                        {daySlots.map((slot, i) => (
                          <div key={slot.index} className="flex items-center gap-3 bg-gray-50 rounded-lg p-2">
                            <span className="text-xs text-gray-400 w-16">Block {i + 1}</span>
                            <input type="time" value={slot.start_time}
                              onChange={e => updateSlot(slot.index, 'start_time', e.target.value)}
                              className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
                            <span className="text-gray-400 text-sm">to</span>
                            <input type="time" value={slot.end_time}
                              onChange={e => updateSlot(slot.index, 'end_time', e.target.value)}
                              className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
                            <button onClick={() => removeSlot(slot.index)}
                              className="text-red-400 hover:text-red-600 text-xs transition ml-auto">
                              Remove
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
            {weeklyError && <p className="text-red-500 text-sm mb-4">{weeklyError}</p>}
            <button onClick={saveWeekly} disabled={savingWeekly}
              className="w-full bg-teal-600 text-white py-3 rounded-lg font-medium hover:bg-teal-700 transition disabled:opacity-50">
              {savingWeekly ? 'Saving...' : savedWeekly ? '✓ Saved!' : 'Save weekly schedule'}
            </button>
          </>
        )}

        {/* Date exceptions tab */}
        {activeTab === 'dates' && (
          <>
            <p className="text-xs text-gray-400 mb-4">
              Add specific dates where you are available outside your normal schedule, or dates you are not available despite your normal schedule.
            </p>

            {/* Add override form */}
            {!showAddOverride ? (
              <button
                onClick={() => setShowAddOverride(true)}
                className="w-full border-2 border-dashed border-gray-200 rounded-xl py-4 text-sm text-gray-400 hover:border-teal-300 hover:text-teal-500 transition mb-6">
                + Add date exception
              </button>
            ) : (
              <div className="bg-white rounded-xl p-5 shadow-sm mb-6">
                <h3 className="font-medium text-gray-700 mb-4">Add date exception</h3>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">Date</label>
                    <input
                      type="date"
                      min={today}
                      value={newOverride.date}
                      onChange={e => setNewOverride(o => ({ ...o, date: e.target.value }))}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>

                    <div>
                    <label className="block text-xs font-medium text-gray-500 mb-2">Type</label>
                    <div className="flex flex-col gap-2">
                        <label className="flex items-center gap-2 cursor-pointer p-2 rounded-lg hover:bg-gray-50">
                        <input
                            type="radio"
                            checked={newOverride.override_type === 'unavailable'}
                            onChange={() => setNewOverride(o => ({ ...o, override_type: 'unavailable' }))}
                        />
                        <div>
                            <p className="text-sm font-medium text-gray-700">🔴 Not available — entire day</p>
                            <p className="text-xs text-gray-400">Block the whole day regardless of weekly schedule</p>
                        </div>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer p-2 rounded-lg hover:bg-gray-50">
                        <input
                            type="radio"
                            checked={newOverride.override_type === 'unavailable_block'}
                            onChange={() => setNewOverride(o => ({ ...o, override_type: 'unavailable_block' }))}
                        />
                        <div>
                            <p className="text-sm font-medium text-gray-700">🟡 Not available — specific hours</p>
                            <p className="text-xs text-gray-400">Block specific hours on this day</p>
                        </div>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer p-2 rounded-lg hover:bg-gray-50">
                        <input
                            type="radio"
                            checked={newOverride.override_type === 'available'}
                            onChange={() => setNewOverride(o => ({ ...o, override_type: 'available' }))}
                        />
                        <div>
                            <p className="text-sm font-medium text-gray-700">🟢 Extra availability</p>
                            <p className="text-xs text-gray-400">Add hours on a day not in your weekly schedule</p>
                        </div>
                        </label>
                    </div>
                    </div>

                  {(newOverride.override_type === 'available' || newOverride.override_type === 'unavailable_block') && (
                    <div className="flex items-center gap-3">
                      <div>
                        <label className="block text-xs font-medium text-gray-500 mb-1">From</label>
                        <input
                          type="time"
                          value={newOverride.start_time}
                          onChange={e => setNewOverride(o => ({ ...o, start_time: e.target.value }))}
                          className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                        />
                      </div>
                      <span className="text-gray-400 mt-4">to</span>
                      <div>
                        <label className="block text-xs font-medium text-gray-500 mb-1">To</label>
                        <input
                          type="time"
                          value={newOverride.end_time}
                          onChange={e => setNewOverride(o => ({ ...o, end_time: e.target.value }))}
                          className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                        />
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">
                      Reason <span className="text-gray-400">(optional — shown to clients)</span>
                    </label>
                    <input
                      value={newOverride.reason}
                      onChange={e => setNewOverride(o => ({ ...o, reason: e.target.value }))}
                      placeholder="e.g. Holiday, conference, personal day..."
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>

                  <div className="flex gap-3">
                    <button
                      onClick={addOverride}
                      disabled={savingOverride || !newOverride.date}
                      className="flex-1 bg-teal-600 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-teal-700 transition disabled:opacity-50">
                      {savingOverride ? 'Saving...' : 'Save exception'}
                    </button>
                    <button
                      onClick={() => setShowAddOverride(false)}
                      className="flex-1 border border-gray-200 py-2.5 rounded-lg text-sm font-medium hover:bg-gray-50 transition">
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Override list */}
            {overrideList.length === 0 ? (
              <div className="text-center py-12 text-gray-400 bg-white rounded-xl shadow-sm">
                No date exceptions set
              </div>
            ) : (
              <div className="space-y-3">
                {overrideList.map(o => (
                  <div key={o.id} className={`bg-white rounded-xl p-4 shadow-sm border-l-4 ${
                    o.override_type === 'unavailable' ? 'border-red-400' : o.override_type === 'unavailable_block' ? 'border-amber-400' : 'border-green-400'
                  }`}>
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-sm font-medium text-gray-800">
                            {new Date(o.date + 'T12:00:00').toLocaleDateString('en-GB', {
                              weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
                            })}
                          </span>
                          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                            o.override_type === 'unavailable'
                              ? 'bg-red-100 text-red-700'
                              : 'bg-green-100 text-green-700'
                          }`}>
                            {o.override_type === 'unavailable' ? 'Not available — full day' : o.override_type === 'unavailable_block' ? 'Not available — specific hours' : 'Extra availability'}
                          </span>
                        </div>
                        {o.override_type === 'available' && o.start_time && (
                          <p className="text-xs text-gray-500">
                            {o.start_time} — {o.end_time}
                          </p>
                        )}
                        {o.reason && (
                          <p className="text-xs text-gray-400 mt-0.5">{o.reason}</p>
                        )}
                      </div>
                      <button
                        onClick={() => o.id && removeOverride(o.id)}
                        className="text-xs text-red-400 hover:text-red-600 transition ml-4">
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </main>
  )
}
