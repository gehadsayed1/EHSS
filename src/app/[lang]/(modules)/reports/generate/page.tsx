/**
 * Report Generator — SSR entry point.
 *
 * Pre-fetches templates so the generator form opens instantly.
 */

import { checkPagePermission } from '@/features/permissions/utils/checkPagePermission'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

import { fetchTemplates } from '@/server/queries/reportQueries'
import ReportGeneratorView from '@/views/smss/reports/ReportGeneratorView'

const ReportGeneratorPage = async () => {
  await checkPagePermission(PERMISSIONS.REPORTS.VIEW)

  const [templatesResult] = await Promise.allSettled([fetchTemplates({ Page: 1, PageSize: 100, isActive: true })])

  const templates = templatesResult.status === 'fulfilled' ? (templatesResult.value.items ?? []) : []

  if (process.env.NODE_ENV === 'development' && templatesResult.status === 'rejected') {
    console.warn('[ReportGeneratorPage] Failed to fetch templates:', templatesResult.reason)
  }

  return <ReportGeneratorView ssrTemplates={templates} />
}

export default ReportGeneratorPage
