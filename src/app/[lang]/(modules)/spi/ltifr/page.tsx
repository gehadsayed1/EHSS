import { checkPagePermission } from '@/features/permissions/utils/checkPagePermission'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import LTIFRPage from '@/views/spi/ltifr/LTIFRPage'

const Page = async () => {
  await checkPagePermission(PERMISSIONS.SPI.VIEW)

  return <LTIFRPage />
}

export default Page
