import { redirect } from 'next/navigation'

type Props = {
  params: Promise<{ id: string; lang: string }>
}

const RiskDetailsPage = async ({ params }: Props) => {
  const { id, lang } = await params

  redirect(`/${lang}/apps/risk/${id}/overview`)
}

export default RiskDetailsPage
