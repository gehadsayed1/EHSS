import EditBox from '@/views/smss/first-aid/EditBox'

const page = async ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params

  return <EditBox id={id} />
}

export default page
