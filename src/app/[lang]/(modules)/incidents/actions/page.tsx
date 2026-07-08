import CorrectiveActionsListView from '@/views/incidents/actions/CorrectiveActionsListView'

import { redirectActionOnlyUser } from '@/features/permissions/utils/redirectActionOnlyUser'

const CorrectiveActionsPage = async ({ params }: { params: Promise<{ lang: string }> }) => {
  const { lang } = await params

  await redirectActionOnlyUser('CorrectiveActions', [3, 4], lang)
  
return (
    <div className='p-6'>
      <CorrectiveActionsListView locale={lang} />
    </div>
  )
}

export default CorrectiveActionsPage
