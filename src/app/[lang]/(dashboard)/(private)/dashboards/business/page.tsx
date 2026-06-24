import { getServerSession } from 'next-auth'

import type { Locale } from '@/configs/i18n'
import { i18n } from '@/configs/i18n'
import { authOptions } from '@/libs/auth'
import { fetchCompanyInfo } from '@/server/queries/companyQueries'
import { fetchUnifiedTaskSummary } from '@/server/queries/unifiedTaskQueries'
import { serverFetch } from '@/server/fetchWithAuth'
import BusinessDashboardView from '@/views/dashboards/business/BusinessDashboardView'
import type { UnifiedTaskSummary } from '@/types/unified-task.types'
import type { SafetyPolicy } from '@/types/smss/companyDataModule/safetyPolicyTypes'

interface PageProps {
  params: Promise<{ lang: string }>
}

const BusinessPage = async ({ params }: PageProps) => {
  const { lang: rawLang } = await params
  const lang: Locale = i18n.locales.includes(rawLang as Locale) ? (rawLang as Locale) : i18n.defaultLocale

  const company = await fetchCompanyInfo()

  const session = await getServerSession(authOptions)
  const userId = session?.user?.id ?? ''

  let taskSummary: UnifiedTaskSummary | null = null

  if (userId) {
    try {
      taskSummary = await fetchUnifiedTaskSummary({ userId })
    } catch {
      taskSummary = null
    }
  }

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

  return <BusinessDashboardView company={company} lang={lang} latestPolicy={latestPolicy} taskSummary={taskSummary} sessionUserId={userId} />
}

export default BusinessPage
