import CorrectiveActionsListView from '@/views/incidents/actions/CorrectiveActionsListView'

const CorrectiveActionsPage = ({ params }: { params: { lang: string } }) => {
  return (
    <div className='p-6'>
      <CorrectiveActionsListView locale={params.lang} />
    </div>
  )
}

export default CorrectiveActionsPage
