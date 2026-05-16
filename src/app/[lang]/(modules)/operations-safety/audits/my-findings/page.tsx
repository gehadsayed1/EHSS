import { LocaleProvider } from '@/app/[lang]/(modules)/operations-safety/_context/LocaleContext'
import MyFindingsPageView from '@/views/smss/module2/audits/my-findings/MyFindingsPageView'

type Props = {
  params: Promise<{ lang: string }>
}

const MyFindingsPage = async ({ params }: Props) => {
  const { lang } = await params

  return (
    <LocaleProvider locale={lang as 'ar' | 'en'}>
      <MyFindingsPageView />
    </LocaleProvider>
  )
}

export default MyFindingsPage
