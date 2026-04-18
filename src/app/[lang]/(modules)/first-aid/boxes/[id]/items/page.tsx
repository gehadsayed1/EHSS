import ItemsManagementClient from './ItemsManagementClient'

const page = async ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params

  return <ItemsManagementClient boxId={id} />
}

export default page
