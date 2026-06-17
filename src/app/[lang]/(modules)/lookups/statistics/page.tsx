/**
 * Lookups Statistics page — Server Component.
 * Fetches summary KPIs + full lookup data for the relationship graph.
 */

import { fetchLookupSummary } from '@/server/queries/lookupStatisticsQueries'
import { fetchLookupAll } from '@/server/queries/regionQueries'
import LookupStatisticsView from '@/views/smss/lookups/statistics/LookupStatisticsView'

import { checkPagePermission } from '@/features/permissions/utils/checkPagePermission'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

const LookupStatisticsPage = async () => {
  await checkPagePermission(PERMISSIONS.USERS.MANAGE_PERMISSIONS)

  const [summaryResult, lookupAllResult] = await Promise.allSettled([fetchLookupSummary(), fetchLookupAll()])

  const initialData = summaryResult.status === 'fulfilled' ? summaryResult.value : undefined

  const lookupAll =
    lookupAllResult.status === 'fulfilled' ? lookupAllResult.value : { activities: [], cities: [], regions: [] }

  if (process.env.NODE_ENV === 'development') {
    if (summaryResult.status === 'rejected') {
      console.warn('[LookupStatisticsPage] Failed to fetch summary:', summaryResult.reason)
    }

    if (lookupAllResult.status === 'rejected') {
      console.warn('[LookupStatisticsPage] Failed to fetch lookup/all:', lookupAllResult.reason)
    }
  }

  return (
    <LookupStatisticsView
      initialData={initialData}
      allRegions={lookupAll.regions}
      allCities={lookupAll.cities}
      allActivities={lookupAll.activities}
    />
  )
}

export default LookupStatisticsPage
