import UsageHistoryClient from './UsageHistoryClient'

const page = async ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params

  return <UsageHistoryClient boxId={id} />
}

export default page
