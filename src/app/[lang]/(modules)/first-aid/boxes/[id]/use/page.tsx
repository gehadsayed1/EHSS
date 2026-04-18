import RecordUsage from '@/views/smss/first-aid/RecordUsage'

const page = async ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params

  return <RecordUsage boxId={id} />
}

export default page
