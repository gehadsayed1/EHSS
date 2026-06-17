import { LocaleProvider } from '@/app/[lang]/(modules)/operations-safety/_context/LocaleContext'
import FindingsPageView from '@/views/smss/module2/audits/findings/FindingsPageView'
import { checkPagePermission } from '@/features/permissions/utils/checkPagePermission'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

type Props = {
  params: Promise<{ lang: string }>
}

const AuditFindingsPage = async ({ params }: Props) => {
  const { lang } = await params

  await checkPagePermission(PERMISSIONS.AUDITS.VIEW)

  return (
    <LocaleProvider locale={lang as 'ar' | 'en'}>
      <FindingsPageView />
    </LocaleProvider>
  )
}

export default AuditFindingsPage
