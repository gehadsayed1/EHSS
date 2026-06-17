import type { Locale } from '@/configs/i18n'
import { i18n } from '@/configs/i18n'
import { fetchCompanyInfo } from '@/server/queries/companyQueries'
import { fetchUnifiedTaskSummary } from '@/server/queries/unifiedTaskQueries'
import BusinessDashboardView from '@/views/dashboards/business/BusinessDashboardView'
import type { UnifiedTaskSummary } from '@/types/unified-task.types'

interface PageProps {
  params: Promise<{ lang: string }>
}

const BusinessPage = async ({ params }: PageProps) => {
  const { lang: rawLang } = await params
  const lang: Locale = i18n.locales.includes(rawLang as Locale) ? (rawLang as Locale) : i18n.defaultLocale

  const company = await fetchCompanyInfo()

  let taskSummary: UnifiedTaskSummary | null = null

  try {
    taskSummary = await fetchUnifiedTaskSummary()
  } catch {
    taskSummary = null
  }

  return <BusinessDashboardView company={company} taskSummary={taskSummary} lang={lang} />
}

export default BusinessPage
