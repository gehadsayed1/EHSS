import RiskDetailLayout from '@/views/smss/module6/details/RiskDetailLayout'

type Props = {
  children: React.ReactNode
  params: Promise<{ id: string; lang: string }>
}

const RiskLayout = async ({ children, params }: Props) => {
  const { id } = await params

  return <RiskDetailLayout id={id}>{children}</RiskDetailLayout>
}

export default RiskLayout
