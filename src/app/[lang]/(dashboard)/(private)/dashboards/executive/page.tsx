import type { Locale } from '@/configs/i18n'
import { i18n } from '@/configs/i18n'
import { fetchAllDashboardStatistics } from '@/server/queries/dashboardStatisticsQueries'
import { fetchCompanyInfo, fetchCompanyGovernanceStatistics } from '@/server/queries/companyQueries'
import { fetchMyTasks } from '@/server/queries/taskQueries'
import { fetchUnifiedTaskSummary } from '@/server/queries/unifiedTaskQueries'
import { serverFetch } from '@/server/fetchWithAuth'
import ExecutiveDashboardView from '@/views/executive/ExecutiveDashboardView'
import type { UnifiedTaskSummary } from '@/types/unified-task.types'
import type { SafetyPolicy } from '@/types/smss/companyDataModule/safetyPolicyTypes'

interface PageProps {
  params: Promise<{ lang: string }>
}

const ExecutivePage = async ({ params }: PageProps) => {
  const { lang: rawLang } = await params
  const lang: Locale = i18n.locales.includes(rawLang as Locale) ? (rawLang as Locale) : i18n.defaultLocale

  const [stats, company, governance, myTasks] = await Promise.all([
    fetchAllDashboardStatistics(),
    fetchCompanyInfo(),
    fetchCompanyGovernanceStatistics(),
    fetchMyTasks()
  ])

  let taskSummary: UnifiedTaskSummary | null = null

  try {
    taskSummary = await fetchUnifiedTaskSummary()
  } catch {
    taskSummary = null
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

  return (
    <ExecutiveDashboardView
      stats={stats}
      company={company}
      governance={governance}
      lang={lang}
      myTasks={myTasks}
      taskSummary={taskSummary}
      latestPolicy={latestPolicy}
    />
  )
}

export default ExecutivePage
