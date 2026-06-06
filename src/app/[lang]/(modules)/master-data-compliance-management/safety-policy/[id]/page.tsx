import SafetyPolicyViewPage from '@/views/smss/module1/(safetyPolicy)/SafetyPolicyViewPage'

export default async function SafetyPolicyViewRoute({ params }: { params: Promise<{ lang: string; id: string }> }) {
  const { id } = await params

  return <SafetyPolicyViewPage policyId={id} />
}
