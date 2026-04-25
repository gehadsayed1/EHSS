import { normalizeLocale } from '@/lib/locale'
import { LocaleProvider } from './_context/LocaleContext'

type Props = {
  children: React.ReactNode
  params: Promise<{ lang: string }>
}

export default async function RiskManagementLayout({
  children,
  params
}: Props) {
  // Layout provides CSR context only - SSR pages may independently compute same normalized value
  const { lang } = await params
  const locale = normalizeLocale(lang)

  return (
    <LocaleProvider locale={locale}>
      {children}
    </LocaleProvider>
  )
}
