import BoxDetails from '@/views/smss/first-aid/BoxDetails'

const page = ({ params }: { params: { id: string } }) => {
  return <BoxDetails id={params.id} />
}

export default page
