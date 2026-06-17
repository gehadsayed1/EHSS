import CorrectiveActionsListView from '@/views/incidents/actions/CorrectiveActionsListView'

import { checkPagePermission } from '@/features/permissions/utils/checkPagePermission'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

const CorrectiveActionsPage = async ({ params }: { params: Promise<{ lang: string }> }) => {
  const { lang } = await params

  await checkPagePermission(PERMISSIONS.CORRECTIVE_ACTIONS.VIEW)
  
return (
    <div className='p-6'>
      <CorrectiveActionsListView locale={lang} />
    </div>
  )
}

export default CorrectiveActionsPage
