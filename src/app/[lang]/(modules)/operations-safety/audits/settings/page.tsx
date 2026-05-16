import { LocaleProvider } from '@/app/[lang]/(modules)/operations-safety/_context/LocaleContext'
import AuditTypesListTable from '@/views/smss/module2/audits/settings/AuditTypesListTable'
import { Box } from '@mui/material'

type Props = {
  params: Promise<{ lang: string }>
}

const AuditSettingsPage = async ({ params }: Props) => {
  const { lang } = await params

  return (
    <LocaleProvider locale={lang as 'ar' | 'en'}>
      <Box sx={{ p: { xs: 4, md: 6 } }}>
        <AuditTypesListTable />
      </Box>
    </LocaleProvider>
  )
}

export default AuditSettingsPage
