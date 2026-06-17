import type { Locale } from '@/configs/i18n'
import { i18n } from '@/configs/i18n'
import { fetchCompanyInfo } from '@/server/queries/companyQueries'
import BusinessDashboardView from '@/views/dashboards/business/BusinessDashboardView'

interface PageProps {
  params: Promise<{ lang: string }>
}

const BusinessPage = async ({ params }: PageProps) => {
  const { lang: rawLang } = await params
  const lang: Locale = i18n.locales.includes(rawLang as Locale) ? (rawLang as Locale) : i18n.defaultLocale

  const company = await fetchCompanyInfo()

  return <BusinessDashboardView company={company} lang={lang} />
}

export default BusinessPage
