import { LocaleProvider } from '@/app/[lang]/(modules)/operations-safety/_context/LocaleContext'
import AuditTemplateDetails from '@/views/smss/module2/audits/AuditTemplateDetails'
import { checkPagePermission } from '@/features/permissions/utils/checkPagePermission'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

type Props = {
  params: Promise<{ lang: string; id: string }>
}

const AuditTemplateDetailsPage = async ({ params }: Props) => {
  const { lang } = await params

  await checkPagePermission(PERMISSIONS.AUDITS.VIEW)

  return (
    <LocaleProvider locale={lang as 'ar' | 'en'}>
      <AuditTemplateDetails />
    </LocaleProvider>
  )
}

export default AuditTemplateDetailsPage
