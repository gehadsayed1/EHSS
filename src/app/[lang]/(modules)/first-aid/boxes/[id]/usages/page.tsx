import UsageHistory from '@/views/smss/first-aid/UsageHistory'

const page = ({ params }: { params: { id: string } }) => {
  return <UsageHistory boxId={params.id} />
}

export default page
