import ContractViewPage from '@/views/smss/module1/(contracts)/ContractViewPage'

export default async function ContractViewRoute({ params }: { params: Promise<{ lang: string; id: string }> }) {
  const { id } = await params

  return <ContractViewPage contractId={id} />
}
