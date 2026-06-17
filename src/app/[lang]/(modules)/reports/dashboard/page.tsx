/**
 * Reports Dashboard — SSR entry point.
 *
 * Fetches statistics server-side so the page renders with data on first load.
 * Falls back gracefully if the statistics endpoint is unavailable.
 */

import { checkPagePermission } from '@/features/permissions/utils/checkPagePermission'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

import ReportsDashboard from '@/views/smss/reports/ReportsDashboard'
import { fetchReportStatistics } from '@/server/queries/reportQueries'
import type { ReportStatistics } from '@/types/reports'

const ReportsDashboardPage = async () => {
  await checkPagePermission(PERMISSIONS.REPORTS.VIEW)
  let statistics: ReportStatistics | null = null

  try {
    statistics = await fetchReportStatistics()
  } catch {
    // Graceful fallback — dashboard renders with zeros
  }

  return <ReportsDashboard initialStatistics={statistics} />
}

export default ReportsDashboardPage
