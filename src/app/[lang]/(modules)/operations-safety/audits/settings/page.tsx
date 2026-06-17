import { Box } from '@mui/material'

import { LocaleProvider } from '@/app/[lang]/(modules)/operations-safety/_context/LocaleContext'
import AuditTypesListTable from '@/views/smss/module2/audits/settings/AuditTypesListTable'
import { checkPagePermission } from '@/features/permissions/utils/checkPagePermission'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

type Props = {
  params: Promise<{ lang: string }>
}

const AuditSettingsPage = async ({ params }: Props) => {
  const { lang } = await params

  await checkPagePermission(PERMISSIONS.AUDITS.VIEW)

  return (
    <LocaleProvider locale={lang as 'ar' | 'en'}>
      <Box sx={{ p: { xs: 4, md: 6 } }}>
        <AuditTypesListTable />
      </Box>
    </LocaleProvider>
  )
}

export default AuditSettingsPage
