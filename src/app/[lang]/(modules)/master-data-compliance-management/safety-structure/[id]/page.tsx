import SafetyRoleDetails from '@/views/smss/module1/(safetyStructure)/SafetyRoleDetails'

export default async function SafetyRoleDetailsPage({ params }: { params: Promise<{ lang: string; id: string }> }) {
  const { id } = await params

  return <SafetyRoleDetails id={id} />
}
