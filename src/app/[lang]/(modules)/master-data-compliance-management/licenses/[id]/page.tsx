import LicenseViewPage from '@/views/smss/module1/(licenses)/LicenseViewPage'

export default async function LicenseViewRoute({ params }: { params: Promise<{ lang: string; id: string }> }) {
  const { id } = await params

  return <LicenseViewPage licenseId={id} />
}
