import RiskDetailsView from '@/views/smss/module6/details/RiskDetailsView'

type RiskDetailsPageProps = {
  params: Promise<{
    id: string
    lang: string
  }>
}

const RiskDetailsPage = async ({ params }: RiskDetailsPageProps) => {
  const { id } = await params

  return <RiskDetailsView id={id} />
}

export default RiskDetailsPage
