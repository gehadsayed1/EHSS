import { redirect } from 'next/navigation'

type Props = {
  params: Promise<{ lang: string; id: string }>
}

const HazardDetailRedirect = async ({ params }: Props) => {
  const { lang, id } = await params
  redirect(`/${lang}/risk-management/hazard-identification/${id}/overview`)
}

export default HazardDetailRedirect
