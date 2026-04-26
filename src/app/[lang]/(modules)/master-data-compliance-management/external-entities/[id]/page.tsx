import ExternalEntityUsers from '@/views/smss/module1/(external-entities)/ExternalEntityUsers'

export default async function ExternalEntityUsersPage({ params }: { params: Promise<{ lang: string; id: string }> }) {
  const { id } = await params

  return <ExternalEntityUsers id={id} />
}
