import { redirect } from 'next/navigation'

type Props = {
  params: Promise<{ id: string }>
}

const HazardDetailRedirect = async ({ params }: Props) => {
  const { id } = await params
  redirect(`./${id}/overview`)
}

export default HazardDetailRedirect
