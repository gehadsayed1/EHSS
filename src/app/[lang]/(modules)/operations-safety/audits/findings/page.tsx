import { LocaleProvider } from '@/app/[lang]/(modules)/operations-safety/_context/LocaleContext'
import FindingsPageView from '@/views/smss/module2/audits/findings/FindingsPageView'

type Props = {
  params: Promise<{ lang: string }>
}

const AuditFindingsPage = async ({ params }: Props) => {
  const { lang } = await params

  return (
    <LocaleProvider locale={lang as 'ar' | 'en'}>
      <FindingsPageView />
    </LocaleProvider>
  )
}

export default AuditFindingsPage
