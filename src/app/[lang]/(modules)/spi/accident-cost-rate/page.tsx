import { checkPagePermission } from '@/features/permissions/utils/checkPagePermission'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import AccidentCostRatePage from '@/views/spi/accident-cost-rate/AccidentCostRatePage'

const Page = async () => {
  await checkPagePermission(PERMISSIONS.SPI.VIEW)

  return <AccidentCostRatePage />
}

export default Page
