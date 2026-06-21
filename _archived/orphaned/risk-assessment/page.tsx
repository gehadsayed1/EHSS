import { checkPagePermission } from '@/features/permissions/utils/checkPagePermission'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import ComingSoon from '@/views/smss/module6/ComingSoon'

const RiskAssessmentPage = async () => {
  await checkPagePermission(PERMISSIONS.RISKS.VIEW)

  return <ComingSoon title='Risk Assessment' />
}

export default RiskAssessmentPage
