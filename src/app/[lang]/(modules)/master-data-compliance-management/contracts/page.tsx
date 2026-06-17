import { RouteGuard } from '@/features/permissions/components/RouteGuard'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import ContractsTableList from '@/views/smss/module1/(contracts)/ContractsTableList'

const page = () => {
  return (
    <RouteGuard permission={PERMISSIONS.CONTRACTS.VIEW}>
      <ContractsTableList />
    </RouteGuard>
  )
}

export default page
