import type { Locale } from '@/configs/i18n'
import { i18n } from '@/configs/i18n'
import { fetchCompanyInfo } from '@/server/queries/companyQueries'
import { serverFetch } from '@/server/fetchWithAuth'
import BusinessDashboardView from '@/views/dashboards/business/BusinessDashboardView'
import type { SafetyPolicy } from '@/types/smss/companyDataModule/safetyPolicyTypes'

interface PageProps {
  params: Promise<{ lang: string }>
}

const BusinessPage = async ({ params }: PageProps) => {
  const { lang: rawLang } = await params
  const lang: Locale = i18n.locales.includes(rawLang as Locale) ? (rawLang as Locale) : i18n.defaultLocale

  const company = await fetchCompanyInfo()

  let latestPolicy: SafetyPolicy | null = null

  try {
    const policyResponse = await serverFetch<{ items?: SafetyPolicy[]; data?: SafetyPolicy[] }>(
      '/SafetyPolicy/paged?Page=1&PageSize=1&SortBy=createdAt&SortOrder=desc'
    )

    const items = policyResponse?.items ?? policyResponse?.data ?? []

    latestPolicy = Array.isArray(items) ? items[0] ?? null : null
  } catch {
    latestPolicy = null
  }

  return <BusinessDashboardView company={company} lang={lang} latestPolicy={latestPolicy} />
}

export default BusinessPage
