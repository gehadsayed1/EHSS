import { LocaleProvider } from '@/app/[lang]/(modules)/operations-safety/_context/LocaleContext'
import AuditTemplateDetails from '@/views/smss/module2/audits/AuditTemplateDetails'

type Props = {
  params: Promise<{ lang: string; id: string }>
}

const AuditTemplateDetailsPage = async ({ params }: Props) => {
  const { lang } = await params

  return (
    <LocaleProvider locale={lang as 'ar' | 'en'}>
      <AuditTemplateDetails />
    </LocaleProvider>
  )
}

export default AuditTemplateDetailsPage
