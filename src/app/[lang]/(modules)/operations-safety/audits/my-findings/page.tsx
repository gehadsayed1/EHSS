import { LocaleProvider } from '@/app/[lang]/(modules)/operations-safety/_context/LocaleContext'
import MyFindingsPageView from '@/views/smss/module2/audits/my-findings/MyFindingsPageView'
import { checkPagePermission } from '@/features/permissions/utils/checkPagePermission'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

type Props = {
  params: Promise<{ lang: string }>
}

const MyFindingsPage = async ({ params }: Props) => {
  const { lang } = await params

  await checkPagePermission(PERMISSIONS.AUDITS.VIEW)

  return (
    <LocaleProvider locale={lang as 'ar' | 'en'}>
      <MyFindingsPageView />
    </LocaleProvider>
  )
}

export default MyFindingsPage
