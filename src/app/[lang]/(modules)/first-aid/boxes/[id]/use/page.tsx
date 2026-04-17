import RecordUsage from '@/views/smss/first-aid/RecordUsage'

const page = ({ params }: { params: { id: string } }) => {
  return <RecordUsage boxId={params.id} />
}

export default page
