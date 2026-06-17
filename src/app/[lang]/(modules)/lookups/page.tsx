/**
 * Lookups module main page — Server Component.
 *
 * Fetches initial data for all three entities (Activities, Regions, Cities)
 * in parallel using Promise.allSettled. Passes SSR data to the client container.
 *
 * Uses /Lookup/all for the regions/cities/activities dropdown data (W2 fix).
 * Each entity's paged query only runs for its own tab's active filters.
 */

import { parsePage, parsePageSize } from '@/lib/pagination'
import { fetchActivitiesPaged } from '@/server/queries/activityQueries'
import { fetchRegionsPaged, fetchLookupAll } from '@/server/queries/regionQueries'
import { fetchCitiesPaged } from '@/server/queries/cityQueries'
import LookupsListTable from '@/views/smss/lookups/LookupsListTable'

import { checkPagePermission } from '@/features/permissions/utils/checkPagePermission'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

const LookupsPage = async ({ searchParams }: Props) => {
  // ✅ REQUIRED: await searchParams (Next.js 16 async searchParams)
  const params = await searchParams

  await checkPagePermission(PERMISSIONS.USERS.MANAGE_PERMISSIONS)

  // Determine active tab from URL (default: activities)
  const activeTab = typeof params.tab === 'string' ? params.tab : 'activities'

  // Only pass tab-specific filters to each entity's paged query (W1 fix — server side)
  const isActivitiesTab = activeTab === 'activities'
  const isRegionsTab = activeTab === 'regions'
  const isCitiesTab = activeTab === 'cities'

  const searchTerm = typeof params.SearchTerm === 'string' ? params.SearchTerm : undefined

  const isActiveFilter =
    typeof params.isActive === 'string' && params.isActive !== '' ? params.isActive === 'true' : undefined

  const regionCodeFilter = typeof params.regionCode === 'string' ? params.regionCode : undefined

  // ✅ REQUIRED: Promise.allSettled — partial failures never break the page
  const [activitiesResult, regionsResult, citiesResult, lookupAllResult] = await Promise.allSettled([
    fetchActivitiesPaged({
      Page: parsePage(params),
      PageSize: parsePageSize(params),

      // Only apply filters when this is the active tab
      SearchTerm: isActivitiesTab ? searchTerm : undefined,
      isActive: isActivitiesTab ? isActiveFilter : undefined
    }),
    fetchRegionsPaged({
      Page: parsePage(params),
      PageSize: parsePageSize(params),
      SearchTerm: isRegionsTab ? searchTerm : undefined,
      isActive: isRegionsTab ? isActiveFilter : undefined
    }),
    fetchCitiesPaged({
      Page: parsePage(params),
      PageSize: parsePageSize(params),
      SearchTerm: isCitiesTab ? searchTerm : undefined,
      isActive: isCitiesTab ? isActiveFilter : undefined,
      regionCode: isCitiesTab ? regionCodeFilter : undefined
    }),

    // W2: Use /Lookup/all for dropdown data — single call for all lookup reference data
    fetchLookupAll()
  ])

  // Extract values — failed fetches fall back to safe defaults
  const initialActivities = activitiesResult.status === 'fulfilled' ? activitiesResult.value : undefined
  const initialRegions = regionsResult.status === 'fulfilled' ? regionsResult.value : undefined
  const initialCities = citiesResult.status === 'fulfilled' ? citiesResult.value : undefined

  const lookupAll =
    lookupAllResult.status === 'fulfilled' ? lookupAllResult.value : { activities: [], cities: [], regions: [] }

  // Log any failed fetches in development
  if (process.env.NODE_ENV === 'development') {
    if (activitiesResult.status === 'rejected') {
      console.warn('[LookupsPage] Failed to fetch activities:', activitiesResult.reason)
    }

    if (regionsResult.status === 'rejected') {
      console.warn('[LookupsPage] Failed to fetch regions:', regionsResult.reason)
    }

    if (citiesResult.status === 'rejected') {
      console.warn('[LookupsPage] Failed to fetch cities:', citiesResult.reason)
    }

    if (lookupAllResult.status === 'rejected') {
      console.warn('[LookupsPage] Failed to fetch lookup/all:', lookupAllResult.reason)
    }
  }

  return (
    <LookupsListTable
      initialActivities={initialActivities}
      initialRegions={initialRegions}
      initialCities={initialCities}
      allRegions={lookupAll.regions}
      allCities={lookupAll.cities}
      allActivities={lookupAll.activities}
      defaultTab={activeTab}
    />
  )
}

export default LookupsPage
