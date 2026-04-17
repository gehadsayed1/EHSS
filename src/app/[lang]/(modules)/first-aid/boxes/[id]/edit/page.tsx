import EditBox from '@/views/smss/first-aid/EditBox'

const page = ({ params }: { params: { id: string } }) => {
  return <EditBox id={params.id} />
}

export default page
