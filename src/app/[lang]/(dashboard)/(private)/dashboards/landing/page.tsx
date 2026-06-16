import type { Locale } from '@/configs/i18n'
import { i18n } from '@/configs/i18n'
import { fetchAllDashboardStatistics } from '@/server/queries/dashboardStatisticsQueries'
import { fetchUnifiedTaskSummary } from '@/server/queries/unifiedTaskQueries'
import LandingDashboardView from '@/views/landing/LandingDashboardView'
import type { UnifiedTaskSummary } from '@/types/unified-task.types'

interface PageProps {
  params: Promise<{ lang: string }>
}

const LandingPage = async ({ params }: PageProps) => {
  const { lang: rawLang } = await params
  const lang: Locale = i18n.locales.includes(rawLang as Locale) ? (rawLang as Locale) : i18n.defaultLocale

  const stats = await fetchAllDashboardStatistics()

  let taskSummary: UnifiedTaskSummary | null = null

  try {
    taskSummary = await fetchUnifiedTaskSummary()
  } catch {
    taskSummary = null
  }

  return <LandingDashboardView stats={stats} lang={lang} taskSummary={taskSummary} />
}

export default LandingPage
