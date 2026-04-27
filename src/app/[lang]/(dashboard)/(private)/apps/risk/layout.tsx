import { LocaleProvider } from '@/app/[lang]/(modules)/risk-management/_context/LocaleContext'
import { normalizeLocale } from '@/lib/locale'

type Props = {
  children: React.ReactNode
  params: Promise<{ lang: string }>
}

export default async function RiskAppLayout({ children, params }: Props) {
  const { lang } = await params
  const locale = normalizeLocale(lang)

  return <LocaleProvider locale={locale}>{children}</LocaleProvider>
}
