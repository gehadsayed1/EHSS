import { checkPagePermission } from '@/features/permissions/utils/checkPagePermission'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import SPIDashboard from '@/views/spi/dashboard/SPIDashboard'

const Page = async () => {
  await checkPagePermission(PERMISSIONS.SPI.VIEW)

  return <SPIDashboard />
}

export default Page
