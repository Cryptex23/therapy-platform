import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import BigFiveTest from '@/components/tools/BigFiveTest'
import PHQ9Test from '@/components/tools/PHQ9Test'
import GAD7Test from '@/components/tools/GAD7Test'
import AttachmentTest from '@/components/tools/AttachmentTest'
import BreathingExercise from '@/components/tools/BreathingExercise'
import GroundingExercise from '@/components/tools/GroundingExercise'
import StressResponseTest from '@/components/tools/StressResponseTest'
import WEMWBSTest from '@/components/tools/WEMWBSTest'
import RosenbergTest from '@/components/tools/RosenbergTest'
import ThoughtDiary from '@/components/tools/ThoughtDiary'
import ValuesExercise from '@/components/tools/ValuesExercise'
import MoodTracker from '@/components/tools/MoodTracker'
import GratitudeJournal from '@/components/tools/GratitudeJournal'
import PCL5Checklist from '@/components/tools/PCL5Checklist'


export default async function ToolPage({
  params
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: tool } = await supabase
    .from('assessment_tools')
    .select('*')
    .eq('slug', slug)
    .single()

  if (!tool) redirect('/tools')

  // Redirect to signup if tool requires account
  if (tool.requires_account && !user) {
    redirect(`/signup?redirect=/tools/${slug}`)
  }

  const profile = user ? (await supabase.from('profiles').select('*').eq('id', user.id).single()).data : null

  const props = { tool, user, profile }

  const components: Record<string, React.ComponentType<any>> = {
    'big-five': BigFiveTest,
    'phq9': PHQ9Test,
    'gad7': GAD7Test,
    'wemwbs': WEMWBSTest,
    'rosenberg': RosenbergTest,
    'attachment': AttachmentTest,
    'breathing': BreathingExercise,
    'grounding': GroundingExercise,
    'stress-response': StressResponseTest,
    'thought-diary': ThoughtDiary,
    'values': ValuesExercise,
    'mood-tracker': MoodTracker,
    'Stress-Response': StressResponseTest,
    'Gratitude-Journal': GratitudeJournal,
    'PCL5-Checklist': PCL5Checklist,
  }

  const Component = components[slug]
  if (!Component) redirect('/tools')

  return <Component {...props} />
}