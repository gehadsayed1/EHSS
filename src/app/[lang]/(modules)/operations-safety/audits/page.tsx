import { LocaleProvider } from '@/app/[lang]/(modules)/operations-safety/_context/LocaleContext'
import AuditsListTable from '@/views/smss/module2/audits/AuditsListTable'

type Props = {
  params: Promise<{ lang: string }>
}

const AuditsPage = async ({ params }: Props) => {
  const { lang } = await params

  return (
    <LocaleProvider locale={lang as 'ar' | 'en'}>
      <AuditsListTable />
    </LocaleProvider>
  )
}

export default AuditsPage
