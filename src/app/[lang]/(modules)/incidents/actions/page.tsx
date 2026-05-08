import CorrectiveActionsListView from '@/views/incidents/actions/CorrectiveActionsListView'

const CorrectiveActionsPage = async ({ params }: { params: Promise<{ lang: string }> }) => {
  const { lang } = await params
  return (
    <div className='p-6'>
      <CorrectiveActionsListView locale={lang} />
    </div>
  )
}

export default CorrectiveActionsPage
