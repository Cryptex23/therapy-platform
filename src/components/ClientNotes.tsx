'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import NavBar from '@/components/NavBar'

type Note = {
  id: string
  type: 'client_private' | 'client_to_therapist'
  title: string | null
  content: string
  created_at: string
}

export default function ClientNotes({
  profile,
  notes,
  threadMessages,
  therapistId,
  therapistName,
}: {
  profile: any
  notes: Note[]
  threadMessages: any[]
  therapistId: string | null
  therapistName: string | null
}) {
  const [list, setList] = useState(notes)

  const [threadMessagesState, setThreadMessagesState] =
    useState(threadMessages)

  const [activeTab, setActiveTab] = useState<
    'thread' | 'client_private' | 'client_to_therapist'
  >('thread')

  const [showForm, setShowForm] = useState(false)

  const [title, setTitle] = useState('')

  const [content, setContent] = useState('')

  const [saving, setSaving] = useState(false)

  const [editId, setEditId] = useState<string | null>(null)

  const filtered = list.filter(
    n => n.type === activeTab
  )

  // SAVE NOTE
  const handleSave = async () => {
    if (!content.trim()) return

    setSaving(true)

    const supabase = createClient()

    if (editId) {
      const { data } = await supabase
        .from('notes')
        .update({
          title,
          content,
          updated_at: new Date().toISOString(),
        })
        .eq('id', editId)
        .select()
        .single()

      if (data) {
        setList(l =>
          l.map(n =>
            n.id === editId ? data : n
          )
        )
      }

      setEditId(null)
    } else {
      const { data } = await supabase
        .from('notes')
        .insert({
          author_id: profile.id,
          client_id: profile.id,
          therapist_id: therapistId,
          type: activeTab,
          title,
          content,
          is_thread_message: false,
        })
        .select()
        .single()

      if (data) {
        setList(l => [data, ...l])
      }
    }

    setTitle('')
    setContent('')
    setShowForm(false)
    setSaving(false)
  }

  // EDIT NOTE
  const handleEdit = (note: Note) => {
    setEditId(note.id)
    setTitle(note.title || '')
    setContent(note.content)
    setShowForm(true)
  }

  // DELETE NOTE
  const handleDeleteNote = async (
    id: string
  ) => {
    const confirmed = confirm(
      'Delete this note? This cannot be undone.'
    )

    if (!confirmed) return

    const supabase = createClient()

    await supabase
      .from('notes')
      .delete()
      .eq('id', id)

    setList(l =>
      l.filter(note => note.id !== id)
    )
  }

  // DELETE THREAD MESSAGE
  const handleDeleteThreadMessage = async (
    id: string
  ) => {
    const confirmed = confirm(
      'Delete this message? This cannot be undone.'
    )

    if (!confirmed) return

    const supabase = createClient()

    await supabase
      .from('notes')
      .delete()
      .eq('id', id)

    setThreadMessagesState(m =>
      m.filter(msg => msg.id !== id)
    )
  }

  const tabs = [
    ...(therapistId
      ? [
          {
            key: 'thread',
            label: 'Thread with therapist',
          },
        ]
      : []),

    {
      key: 'client_private',
      label: 'Private journal',
    },

    {
      key: 'client_to_therapist',
      label: 'Notes for therapist',
    },
  ]

  return (
    <main className="min-h-screen bg-gray-50">

      <NavBar
        role="client"
        fullName={
          profile.full_name || profile.email
        }
        avatarUrl={profile.avatar_url}
      />

      <div className="max-w-3xl mx-auto px-8 py-10">

        <h2 className="text-2xl font-bold text-gray-800 mb-2">
          My notes
        </h2>

        <p className="text-gray-500 mb-6">
          Communicate with your therapist
          and keep personal notes.
        </p>

        {/* TABS */}
        <div className="flex rounded-xl overflow-hidden border border-gray-200 mb-6">

          {tabs.map(tab => (
            <button
              key={tab.key}
              onClick={() => {
                setActiveTab(tab.key as any)
                setShowForm(false)
              }}
              className={`flex-1 py-2.5 text-sm font-medium transition ${
                activeTab === tab.key
                  ? 'bg-teal-600 text-white'
                  : 'text-gray-500 hover:bg-gray-50'
              }`}
            >
              {tab.label}
            </button>
          ))}

        </div>

        {/* THREAD */}
        {activeTab === 'thread' &&
          therapistId && (
            <div className="bg-white rounded-xl shadow-sm overflow-hidden">

              <div className="px-4 py-3 border-b border-gray-100 bg-blue-50">

                <p className="text-sm text-blue-700 font-medium">
                  Shared thread with{' '}
                  {therapistName}
                </p>

                <p className="text-xs text-blue-600">
                  Your therapist can see
                  everything here.
                </p>

              </div>

              {/* THREAD MESSAGES */}
              <div className="divide-y divide-gray-100">

                {threadMessagesState.length === 0 ? (
                  <div className="p-6 text-center text-sm text-gray-400">
                    No messages yet
                  </div>
                ) : (
                  threadMessagesState.map(message => (
                    <div
                      key={message.id}
                      className="p-4"
                    >

                      <div className="flex justify-between items-start mb-2">

                        <div>
                          <p className="text-xs text-gray-400">
                            {new Date(
                              message.created_at
                            ).toLocaleString(
                              'en-GB'
                            )}
                          </p>
                        </div>

                        <button
                          onClick={() =>
                            handleDeleteThreadMessage(
                              message.id
                            )
                          }
                          className="text-xs text-red-400 hover:text-red-600 transition"
                        >
                          Delete
                        </button>

                      </div>

                      <p className="text-sm text-gray-700 whitespace-pre-wrap">
                        {message.content}
                      </p>

                    </div>
                  ))
                )}

              </div>

            </div>
          )}

        {/* PRIVATE JOURNAL */}
        {activeTab === 'client_private' && (
          <>

            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6">

              <p className="text-sm text-blue-700 font-medium mb-1">
                These notes are private to you
              </p>

              <p className="text-xs text-blue-600">
                Only you can see your private
                journal.
              </p>

            </div>

            {!showForm && (
              <button
                onClick={() =>
                  setShowForm(true)
                }
                className="w-full border-2 border-dashed border-gray-200 rounded-xl py-4 text-sm text-gray-400 hover:border-teal-300 hover:text-teal-500 transition mb-6"
              >
                + Write a new journal entry
              </button>
            )}

            {showForm && (
              <div className="bg-white rounded-xl p-6 shadow-sm mb-6">

                <input
                  value={title}
                  onChange={e =>
                    setTitle(e.target.value)
                  }
                  placeholder="Title (optional)"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm mb-3"
                />

                <textarea
                  value={content}
                  onChange={e =>
                    setContent(e.target.value)
                  }
                  placeholder="Write your private thoughts here..."
                  rows={5}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm mb-4"
                />

                <div className="flex gap-3">

                  <button
                    onClick={handleSave}
                    disabled={
                      saving ||
                      !content.trim()
                    }
                    className="flex-1 bg-teal-600 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-teal-700 transition disabled:opacity-50"
                  >
                    {saving
                      ? 'Saving...'
                      : editId
                      ? 'Save changes'
                      : 'Save note'}
                  </button>

                  <button
                    onClick={() => {
                      setShowForm(false)
                      setEditId(null)
                      setTitle('')
                      setContent('')
                    }}
                    className="flex-1 border border-gray-200 py-2.5 rounded-lg text-sm font-medium hover:bg-gray-50 transition"
                  >
                    Cancel
                  </button>

                </div>

              </div>
            )}

            {/* NOTES */}
            <div className="space-y-4">

              {filtered.length === 0 ? (
                <div className="text-center py-12 text-gray-400">
                  No journal entries yet
                </div>
              ) : (
                filtered.map(note => (
                  <div
                    key={note.id}
                    className="bg-white rounded-xl p-6 shadow-sm"
                  >

                    <div className="flex justify-between items-start mb-2">

                      <div>

                        {note.title && (
                          <h3 className="font-medium text-gray-800 mb-1">
                            {note.title}
                          </h3>
                        )}

                        <p className="text-xs text-gray-400">
                          {new Date(
                            note.created_at
                          ).toLocaleDateString(
                            'en-GB',
                            {
                              weekday:
                                'long',
                              day: 'numeric',
                              month: 'long',
                              year: 'numeric',
                            }
                          )}
                        </p>

                      </div>

                      <div className="flex gap-2">

                        <button
                          onClick={() =>
                            handleEdit(note)
                          }
                          className="text-xs text-gray-400 hover:text-teal-600 transition"
                        >
                          Edit
                        </button>

                        <button
                          onClick={() =>
                            handleDeleteNote(
                              note.id
                            )
                          }
                          className="text-xs text-red-400 hover:text-red-600 transition"
                        >
                          Delete
                        </button>

                      </div>

                    </div>

                    <p className="text-sm text-gray-600 whitespace-pre-wrap">
                      {note.content}
                    </p>

                  </div>
                ))
              )}

            </div>

          </>
        )}

        {/* NOTES FOR THERAPIST */}
        {activeTab ===
          'client_to_therapist' && (
          <>

            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6">

              <p className="text-sm text-amber-700 font-medium mb-1">
                {therapistName
                  ? `Visible to ${therapistName}`
                  : 'Shared with your therapist'}
              </p>

              <p className="text-xs text-amber-600">
                Your therapist can read
                these notes.
              </p>

            </div>

            {!showForm && (
              <button
                onClick={() =>
                  setShowForm(true)
                }
                className="w-full border-2 border-dashed border-gray-200 rounded-xl py-4 text-sm text-gray-400 hover:border-teal-300 hover:text-teal-500 transition mb-6"
              >
                + Write a note for your therapist
              </button>
            )}

            {showForm && (
              <div className="bg-white rounded-xl p-6 shadow-sm mb-6">

                <input
                  value={title}
                  onChange={e =>
                    setTitle(e.target.value)
                  }
                  placeholder="Title (optional)"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm mb-3"
                />

                <textarea
                  value={content}
                  onChange={e =>
                    setContent(e.target.value)
                  }
                  placeholder="Write something for your therapist..."
                  rows={5}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm mb-4"
                />

                <div className="flex gap-3">

                  <button
                    onClick={handleSave}
                    disabled={
                      saving ||
                      !content.trim()
                    }
                    className="flex-1 bg-teal-600 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-teal-700 transition disabled:opacity-50"
                  >
                    {saving
                      ? 'Saving...'
                      : editId
                      ? 'Save changes'
                      : 'Save note'}
                  </button>

                  <button
                    onClick={() => {
                      setShowForm(false)
                      setEditId(null)
                      setTitle('')
                      setContent('')
                    }}
                    className="flex-1 border border-gray-200 py-2.5 rounded-lg text-sm font-medium hover:bg-gray-50 transition"
                  >
                    Cancel
                  </button>

                </div>

              </div>
            )}

            {/* NOTES */}
            <div className="space-y-4">

              {filtered.length === 0 ? (
                <div className="text-center py-12 text-gray-400">
                  No notes written yet
                </div>
              ) : (
                filtered.map(note => (
                  <div
                    key={note.id}
                    className="bg-white rounded-xl p-6 shadow-sm"
                  >

                    <div className="flex justify-between items-start mb-2">

                      <div>

                        {note.title && (
                          <h3 className="font-medium text-gray-800 mb-1">
                            {note.title}
                          </h3>
                        )}

                        <p className="text-xs text-gray-400">
                          {new Date(
                            note.created_at
                          ).toLocaleDateString(
                            'en-GB',
                            {
                              weekday:
                                'long',
                              day: 'numeric',
                              month: 'long',
                              year: 'numeric',
                            }
                          )}
                        </p>

                      </div>

                      <div className="flex gap-2">

                        <button
                          onClick={() =>
                            handleEdit(note)
                          }
                          className="text-xs text-gray-400 hover:text-teal-600 transition"
                        >
                          Edit
                        </button>

                        <button
                          onClick={() =>
                            handleDeleteNote(
                              note.id
                            )
                          }
                          className="text-xs text-red-400 hover:text-red-600 transition"
                        >
                          Delete
                        </button>

                      </div>

                    </div>

                    <p className="text-sm text-gray-600 whitespace-pre-wrap">
                      {note.content}
                    </p>

                  </div>
                ))
              )}

            </div>

          </>
        )}

      </div>

    </main>
  )
}