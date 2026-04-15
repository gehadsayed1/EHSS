import JSADetailView from '@/views/smss/module6/jsa/JSADetailView'

type Props = {
  params: Promise<{ id: string }>
}

const JSADetailPage = async ({ params }: Props) => {
  const { id } = await params
  return <JSADetailView id={id} />
}

export default JSADetailPage
