import IncidentDetailsView from '@/views/incidents/details/IncidentDetailsView'

export default async function IncidentDetailsPage({ params }: { params: Promise<{ lang: string; id: string }> }) {
  const { id } = await params

  return <IncidentDetailsView id={id} />
}
