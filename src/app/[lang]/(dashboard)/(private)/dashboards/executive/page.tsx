import type { Locale } from '@/configs/i18n'
import { i18n } from '@/configs/i18n'
import { fetchAllDashboardStatistics } from '@/server/queries/dashboardStatisticsQueries'
import { fetchCompanyInfo, fetchCompanyGovernanceStatistics } from '@/server/queries/companyQueries'
import { fetchMyTasks } from '@/server/queries/taskQueries'
import ExecutiveDashboardView from '@/views/executive/ExecutiveDashboardView'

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

  return <ExecutiveDashboardView stats={stats} company={company} governance={governance} lang={lang} myTasks={myTasks} />
}

export default ExecutivePage
