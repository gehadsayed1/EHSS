import BoxDetails from '@/views/smss/first-aid/BoxDetails'

const page = async ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params

  return <BoxDetails id={id} />
}

export default page
