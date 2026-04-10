import { redirect } from 'next/navigation'

export default function ReportIncidentPage({ params }: { params: { lang: string } }) {
  redirect(`/${params.lang}/incidents`)
}
