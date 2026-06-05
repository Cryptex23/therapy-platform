import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import ClientDashboard from '@/components/ClientDashboard'
import TherapistDashboard from '@/components/TherapistDashboard'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: admin } = await supabase
    .from('admins').select('id').eq('id', user.id).single()

  const { data: profile } = await supabase
    .from('profiles').select('*').eq('id', user.id).single()

  if (!profile) redirect('/login')

  if (profile.role === 'therapist') {
    const { data: therapist } = await supabase
      .from('therapists').select('*').eq('id', user.id).single()

    // Get real stats
    const { data: sessions } = await supabase
      .from('sessions')
      .select('id, status, scheduled_at, client_id')
      .eq('therapist_id', user.id)

    const now = new Date()
    const upcoming = sessions?.filter(s =>
      ['pending', 'confirmed'].includes(s.status) &&
      new Date(s.scheduled_at) > now
    ).length || 0

    const uniqueClients = new Set(sessions?.map(s => s.client_id)).size

    const { data: notes } = await supabase
      .from('notes')
      .select('id')
      .eq('therapist_id', user.id)
      .eq('type', 'therapist_to_client')
      .eq('is_thread_message', false)

    return (
      <TherapistDashboard
        profile={profile}
        therapist={therapist}
        isAdmin={!!admin}
        stats={{
          upcoming,
          totalClients: uniqueClients,
          totalNotes: notes?.length || 0,
        }}
      />
    )
  }

const now = new Date().toISOString()
const { data: upcomingSessionsData } = await supabase
  .from('sessions')
  .select('id, scheduled_at, status')
  .eq('client_id', user.id)
  .in('status', ['pending', 'confirmed'])
  .gte('scheduled_at', now)
  .order('scheduled_at', { ascending: true })

const { data: totalSessionsData } = await supabase
  .from('sessions')
  .select('id')
  .eq('client_id', user.id)

// return (
//   <ClientDashboard
//     profile={profile}
//     upcomingSessions={upcomingSessionsData?.length || 0}
//     totalSessions={totalSessionsData?.length || 0}
//     nextSession={upcomingSessionsData?.[0] || null}
//   />
// )
}


// import { createClient } from '@/lib/supabase/server'
// import { redirect } from 'next/navigation'
// import ClientDashboard from '@/components/ClientDashboard'
// import TherapistDashboard from '@/components/TherapistDashboard'

// export default async function DashboardPage() {
//   const supabase = await createClient()
//   const { data: { user }, error: authError } = await supabase.auth.getUser()

//   if (authError || !user) redirect('/login')

//   // Get or create profile
//   let { data: profile } = await supabase
//     .from('profiles')
//     .select('*')
//     .eq('id', user.id)
//     .single()

//   // If no profile exists, create one (handles edge case of missing profile)
//   if (!profile) {
//     const { data: newProfile } = await supabase
//       .from('profiles')
//       .insert({
//         id: user.id,
//         email: user.email,
//         full_name: user.user_metadata?.full_name || null,
//         role: user.user_metadata?.role || 'client',
//       })
//       .select()
//       .single()
//     profile = newProfile
//   }

//   if (!profile) redirect('/login')

//   // Check if admin
//   const { data: adminRecord } = await supabase
//     .from('admins')
//     .select('id')
//     .eq('id', user.id)
//     .single()

//   if (adminRecord) redirect('/admin')

//   if (profile.role === 'therapist') {
//     const { data: therapist } = await supabase
//       .from('therapists')
//       .select('*')
//       .eq('id', user.id)
//       .single()

//     // Count upcoming sessions
//     const { data: upcomingSessions } = await supabase
//       .from('sessions')
//       .select('id')
//       .eq('therapist_id', user.id)
//       .in('status', ['pending', 'confirmed'])
//       .gte('scheduled_at', new Date().toISOString())

//     const { data: totalSessions } = await supabase
//       .from('sessions')
//       .select('id')
//       .eq('therapist_id', user.id)

//     return (
//       <TherapistDashboard
//         profile={profile}
//         therapist={therapist}
//         upcomingSessions={upcomingSessions?.length || 0}
//         totalSessions={totalSessions?.length || 0}
//       />
//     )
//   }

//   // Client dashboard
//   const { data: upcomingSessions } = await supabase
//     .from('sessions')
//     .select('id')
//     .eq('client_id', user.id)
//     .in('status', ['pending', 'confirmed'])
//     .gte('scheduled_at', new Date().toISOString())

//   const { data: totalSessions } = await supabase
//     .from('sessions')
//     .select('id')
//     .eq('client_id', user.id)

//   return (
//     <ClientDashboard
//       profile={profile}
//       upcomingSessions={upcomingSessions?.length || 0}
//       totalSessions={totalSessions?.length || 0}
//     />
//   )
// }