import { checkPagePermission } from '@/features/permissions/utils/checkPagePermission'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import LTIRPage from '@/views/spi/ltir/LTIRPage'

const Page = async () => {
  await checkPagePermission(PERMISSIONS.SPI.VIEW)

  return <LTIRPage />
}

export default Page
