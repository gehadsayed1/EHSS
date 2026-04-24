import InspectionDetails from '@/views/smss/module2/inspections/InspectionDetails'

export default async function InspectionDetailsPage({ params }: { params: Promise<{ lang: string; id: string }> }) {
  const { id } = await params

  return <InspectionDetails id={id} />
}
