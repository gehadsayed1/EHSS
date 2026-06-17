import { RouteGuard } from '@/features/permissions/components/RouteGuard'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import CompanyInfo from '@/views/smss/module1/CompanyInfo'

const CompanyInfoPage = () => {
  return (
    <RouteGuard permission={PERMISSIONS.COMPANY.VIEW}>
      <CompanyInfo />
    </RouteGuard>
  )
}

export default CompanyInfoPage
