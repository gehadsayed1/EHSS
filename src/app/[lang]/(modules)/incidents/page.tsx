import { redirectActionOnlyUser } from '@/features/permissions/utils/redirectActionOnlyUser'
import IncidentList from '@/views/smss/module3/incidents/IncidentList'

type Props = {
  params: Promise<{ lang: string }>
}

const IncidentsPage = async ({ params }: Props) => {
  const { lang } = await params

  await redirectActionOnlyUser('Incidents', [3, 4], lang)

  return <IncidentList />
}

export default IncidentsPage
