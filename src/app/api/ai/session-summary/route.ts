import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import Anthropic from '@anthropic-ai/sdk'

export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { roughNotes, sessionId, clientName, noteType } = await request.json()

  const client = new Anthropic()

  const prompts: Record<string, string> = {
    soap: `You are a clinical assistant helping a therapist write structured session notes. 
Based on the therapist's rough notes below, generate a professional SOAP note.

Client: ${clientName}
Rough notes: ${roughNotes}

Generate a SOAP note with these sections:
- Subjective (what the client reported)
- Objective (observable behaviours and presentation)
- Assessment (clinical assessment and progress)
- Plan (next steps and interventions)

Be concise, professional, and clinically appropriate. Do not invent information not present in the notes.`,

    dap: `You are a clinical assistant helping a therapist write structured session notes.
Based on the therapist's rough notes below, generate a professional DAP note.

Client: ${clientName}
Rough notes: ${roughNotes}

Generate a DAP note with these sections:
- Data (what was observed and reported)
- Assessment (clinical interpretation)
- Plan (next steps)

Be concise and professional.`,

    client_summary: `You are a clinical assistant helping a therapist write a client-friendly session summary.
Based on the therapist's rough notes, write a warm, accessible summary the client can read.

Client: ${clientName}
Rough notes: ${roughNotes}

Write a brief summary (3-4 sentences) of what was covered in the session, written directly to the client. 
Use plain language, be warm and encouraging. Do not include clinical jargon.`,

    homework: `You are a clinical assistant helping a therapist create homework and tasks for their client.
Based on the session notes below, suggest 3-5 practical homework tasks or exercises for the client.

Client: ${clientName}
Session notes: ${roughNotes}

Format as a numbered list. Each task should be specific, achievable, and therapeutic.`,

    next_session: `You are a clinical assistant helping a therapist plan their next session.
Based on today's session notes, suggest 3-4 focus areas or topics to address in the next session.

Client: ${clientName}
Today's notes: ${roughNotes}

Format as a brief numbered list with a one-line explanation for each.`,
  }

  const prompt = prompts[noteType] || prompts.soap

  const message = await client.messages.create({
    model: 'claude-opus-4-5',
    max_tokens: 1024,
    messages: [{ role: 'user', content: prompt }],
  })

  const generatedText = message.content
    .filter(block => block.type === 'text')
    .map(block => (block as any).text)
    .join('\n')

  return NextResponse.json({ text: generatedText })
}