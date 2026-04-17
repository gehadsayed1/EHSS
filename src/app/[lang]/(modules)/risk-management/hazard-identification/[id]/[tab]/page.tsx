import HazardDetailView from '@/views/smss/module6/hazards/HazardDetailView'

type Props = {
  params: Promise<{ id: string; tab: string }>
}

const HazardDetailPage = async ({ params }: Props) => {
  const { id } = await params
  return <HazardDetailView id={id} />
}

export default HazardDetailPage
