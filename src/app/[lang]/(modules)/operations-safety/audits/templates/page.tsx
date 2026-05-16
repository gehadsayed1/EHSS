import { LocaleProvider } from '@/app/[lang]/(modules)/operations-safety/_context/LocaleContext'
import AuditTemplatesListTable from '@/views/smss/module2/audits/AuditTemplatesListTable'
import { Box } from '@mui/material'

type Props = {
  params: Promise<{ lang: string }>
}

const AuditTemplatesPage = async ({ params }: Props) => {
  const { lang } = await params

  return (
    <LocaleProvider locale={lang as 'ar' | 'en'}>
      <Box sx={{ p: { xs: 4, md: 6 } }}>
        <AuditTemplatesListTable />
      </Box>
    </LocaleProvider>
  )
}

export default AuditTemplatesPage
