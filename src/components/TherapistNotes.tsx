'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import NavBar from '@/components/NavBar'
import SharedThread from '@/components/SharedThread'

export default function TherapistNotes({
  profile,
  clients,
  therapistNotes,
  clientNotes,
  threadMessages,
}: {
  profile: any
  clients: any[]
  therapistNotes: any[]
  clientNotes: any[]
  threadMessages: any[]
}) {
  const [activeTab, setActiveTab] = useState<'thread' | 'my_notes'>('thread')

  const [selectedClient, setSelectedClient] = useState<string | null>(
    clients[0]?.id || null
  )

  const [myNotes, setMyNotes] = useState(therapistNotes)

  const [threadMessagesState, setThreadMessagesState] =
    useState(threadMessages)

  const [showForm, setShowForm] = useState(false)

  const [title, setTitle] = useState('')

  const [content, setContent] = useState('')

  const [saving, setSaving] = useState(false)

  const [editId, setEditId] = useState<string | null>(null)

  const filteredMyNotes = myNotes.filter(
    n => n.client_id === selectedClient
  )

  const filteredClientNotes = clientNotes.filter(
    n => n.client_id === selectedClient
  )

  const filteredThreadMessages =
    threadMessagesState.filter(
      n => n.client_id === selectedClient
    )

  const selectedClientProfile = clients.find(
    c => c.id === selectedClient
  )

  // SAVE NOTE
  const handleSave = async () => {
    if (!content.trim() || !selectedClient) return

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
        setMyNotes(l =>
          l.map(n => (n.id === editId ? data : n))
        )
      }

      setEditId(null)
    } else {
      const { data } = await supabase
        .from('notes')
        .insert({
          author_id: profile.id,
          client_id: selectedClient,
          therapist_id: profile.id,
          type: 'therapist_to_client',
          title,
          content,
          is_thread_message: false,
        })
        .select()
        .single()

      if (data) {
        setMyNotes(l => [data, ...l])
      }
    }

    setTitle('')
    setContent('')
    setShowForm(false)
    setSaving(false)
  }

  // DELETE PRIVATE NOTE
  const handleDeleteNote = async (id: string) => {
    const confirmed = confirm(
      'Delete this note? This cannot be undone.'
    )

    if (!confirmed) return

    const supabase = createClient()

    await supabase
      .from('notes')
      .delete()
      .eq('id', id)

    setMyNotes(l => l.filter(n => n.id !== id))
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

  return (
    <main className="min-h-screen bg-gray-50">

      <NavBar
        role="therapist"
        fullName={profile.full_name || profile.email}
        avatarUrl={profile.avatar_url}
      />

      <div className="max-w-5xl mx-auto px-8 py-10">

        <h2 className="text-2xl font-bold text-gray-800 mb-2">
          Client notes
        </h2>

        <p className="text-gray-500 mb-8">
          Communicate with clients and keep
          private clinical notes.
        </p>

        {clients.length === 0 ? (
          <div className="text-center py-16 text-gray-400 bg-white rounded-xl shadow-sm">
            No clients yet — notes will appear
            once you have confirmed sessions
          </div>
        ) : (
          <div className="flex gap-6">

            {/* SIDEBAR */}
            <div className="w-56 shrink-0">

              <h3 className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-3">
                Your clients
              </h3>

              <div className="space-y-1">

                {clients.map(client => (
                  <button
                    key={client.id}
                    onClick={() => {
                      setSelectedClient(client.id)
                      setShowForm(false)
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition text-left ${
                      selectedClient === client.id
                        ? 'bg-teal-50 text-teal-700'
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    {client.avatar_url ? (
                      <img
                        src={client.avatar_url}
                        alt=""
                        className="w-7 h-7 rounded-full object-cover shrink-0"
                      />
                    ) : (
                      <div className="w-7 h-7 rounded-full bg-teal-100 flex items-center justify-center shrink-0">
                        <span className="text-xs text-teal-600">
                          {client.full_name?.[0] || '?'}
                        </span>
                      </div>
                    )}

                    <span className="truncate">
                      {client.full_name || client.email}
                    </span>

                  </button>
                ))}

              </div>

            </div>

            {/* MAIN AREA */}
            <div className="flex-1 min-w-0">

              {selectedClientProfile && (
                <h3 className="font-semibold text-gray-800 mb-4">
                  {selectedClientProfile.full_name ||
                    selectedClientProfile.email}
                </h3>
              )}

              {/* TABS */}
              <div className="flex rounded-xl overflow-hidden border border-gray-200 mb-6">

                {[
                  {
                    key: 'thread',
                    label: 'Shared thread',
                  },
                  {
                    key: 'my_notes',
                    label: 'My private notes',
                  },
                ].map(tab => (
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

              {/* SHARED THREAD */}
              {activeTab === 'thread' &&
                selectedClient && (
                  <div className="bg-white rounded-xl shadow-sm overflow-hidden">

                    <div className="px-4 py-3 border-b border-gray-100 bg-blue-50">

                      <p className="text-sm text-blue-700 font-medium">
                        Shared conversation
                      </p>

                      <p className="text-xs text-blue-600">
                        Both you and your client can
                        see this thread.
                      </p>

                    </div>

                    {/* THREAD MESSAGES */}
                    <div className="divide-y divide-gray-100">

                      {filteredThreadMessages.length === 0 ? (
                        <div className="p-6 text-sm text-gray-400 text-center">
                          No thread messages yet
                        </div>
                      ) : (
                        filteredThreadMessages.map(message => (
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

              {/* PRIVATE NOTES */}
              {activeTab === 'my_notes' && (
                <>

                  <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6">

                    <p className="text-sm text-amber-700 font-medium mb-1">
                      Private clinical notes
                    </p>

                    <p className="text-xs text-amber-600">
                      Only you and platform administrators
                      can see these notes.
                    </p>

                  </div>

                  {!showForm && (
                    <button
                      onClick={() => setShowForm(true)}
                      className="w-full border-2 border-dashed border-gray-200 rounded-xl py-4 text-sm text-gray-400 hover:border-teal-300 hover:text-teal-500 transition mb-6"
                    >
                      + Add a private note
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
                        placeholder="Clinical notes..."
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

                  {/* NOTES LIST */}
                  <div className="space-y-4">

                    {filteredMyNotes.length === 0 ? (
                      <div className="text-center py-12 text-gray-400">
                        No private notes yet
                      </div>
                    ) : (
                      filteredMyNotes.map(note => (
                        <div
                          key={note.id}
                          className="bg-white rounded-xl p-6 shadow-sm"
                        >

                          <div className="flex justify-between items-start mb-2">

                            <div>

                              {note.title && (
                                <h4 className="font-medium text-gray-800 mb-1">
                                  {note.title}
                                </h4>
                              )}

                              <p className="text-xs text-gray-400">
                                {new Date(
                                  note.created_at
                                ).toLocaleDateString(
                                  'en-GB',
                                  {
                                    weekday: 'long',
                                    day: 'numeric',
                                    month: 'long',
                                    year: 'numeric',
                                  }
                                )}
                              </p>

                            </div>

                            <div className="flex gap-2">

                              <button
                                onClick={() => {
                                  setEditId(note.id)
                                  setTitle(
                                    note.title || ''
                                  )
                                  setContent(
                                    note.content
                                  )
                                  setShowForm(true)
                                }}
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

          </div>
        )}

      </div>

    </main>
  )
}