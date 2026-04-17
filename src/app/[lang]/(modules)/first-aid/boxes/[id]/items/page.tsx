import ItemsManagement from '@/views/smss/first-aid/ItemsManagement'

const page = ({ params }: { params: { id: string } }) => {
  return <ItemsManagement boxId={params.id} />
}

export default page
