import { checkPagePermission } from '@/features/permissions/utils/checkPagePermission'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import AccidentRatePage from '@/views/spi/accident-rate/AccidentRatePage'

const Page = async () => {
  await checkPagePermission(PERMISSIONS.SPI.VIEW)

  return <AccidentRatePage />
}

export default Page
