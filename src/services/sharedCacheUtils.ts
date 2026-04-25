/**
 * sharedCacheUtils.ts
 *
 * Shared cached fetch utilities to eliminate CSR fallback duplication
 * across Risk, Controls, Hazard, and JSA modules.
 */

import { getUsers } from '@/services/usersService'
import { getDepartments } from '@/services/departmentService'
import { getSites } from '@/services/sitesService'
import { getActivities } from '@/services/activitiesService'
import type { User } from '@/services/usersService'
import type { Department } from '@/server/queries/lookupQueries'
import type { Site } from '@/services/sitesService'
import type { Activity } from '@/services/activitiesService'
import axiosInstance from '@/libs/axios'

// ─── In-memory caches ─────────────────────────────────────────────────────────────

let usersCache: User[] | null = null
let departmentsCache: Department[] | null = null
let sitesCache: Site[] | null = null
let activitiesCache: Activity[] | null = null

const CACHE_TTL_MS = 5 * 60_000 // 5 minutes

let usersCacheTs = 0
let departmentsCacheTs = 0
let sitesCacheTs = 0
let activitiesCacheTs = 0

// ─── User cache ────────────────────────────────────────────────────────────────

export async function getUsersCached(): Promise<User[]> {
  if (usersCache && Date.now() - usersCacheTs < CACHE_TTL_MS) {
    return usersCache
  }

  try {
    const data = await getUsers()
    usersCache = data
    usersCacheTs = Date.now()
    return data
  } catch (err) {
    console.error('[SSR] getUsersCached failed', err)
    return []
  }
}

export function invalidateUsersCache(): void {
  usersCache = null
  usersCacheTs = 0
}

// ─── Department cache ───────────────────────────────────────────────────────────

export async function getDepartmentsCached(): Promise<Department[]> {
  if (departmentsCache && Date.now() - departmentsCacheTs < CACHE_TTL_MS) {
    return departmentsCache
  }

  try {
    // TODO: Replace with non-paginated endpoint or backend-guaranteed full dataset
    const response = await axiosInstance.get('/Departments/paged?Page=1&PageSize=500')
    const data = response.data?.items ?? response.data ?? []
    departmentsCache = data
    departmentsCacheTs = Date.now()
    return data
  } catch (err) {
    console.error('[SSR] getDepartmentsCached failed', err)
    return []
  }
}

export function invalidateDepartmentsCache(): void {
  departmentsCache = null
  departmentsCacheTs = 0
}

// ─── Sites cache ────────────────────────────────────────────────────────────────

export async function getSitesCached(): Promise<Site[]> {
  if (sitesCache && Date.now() - sitesCacheTs < CACHE_TTL_MS) {
    return sitesCache
  }

  try {
    const data = await getSites()
    sitesCache = data
    sitesCacheTs = Date.now()
    return data
  } catch (err) {
    console.error('[SSR] getSitesCached failed', err)
    return []
  }
}

export function invalidateSitesCache(): void {
  sitesCache = null
  sitesCacheTs = 0
}

// ─── Activities cache ───────────────────────────────────────────────────────────

export async function getActivitiesCached(): Promise<Activity[]> {
  if (activitiesCache && Date.now() - activitiesCacheTs < CACHE_TTL_MS) {
    return activitiesCache
  }

  try {
    const data = await getActivities()
    activitiesCache = data
    activitiesCacheTs = Date.now()
    return data
  } catch (err) {
    console.error('[SSR] getActivitiesCached failed', err)
    return []
  }
}

export function invalidateActivitiesCache(): void {
  activitiesCache = null
  activitiesCacheTs = 0
}

// ─── Bulk cache operations ───────────────────────────────────────────────────────

export function invalidateAllLookupCaches(): void {
  invalidateUsersCache()
  invalidateDepartmentsCache()
  invalidateSitesCache()
  invalidateActivitiesCache()
}

// ─── Prefetch utilities ─────────────────────────────────────────────────────────

export async function prefetchAllLookupData(): Promise<{
  users: User[]
  departments: Department[]
  sites: Site[]
  activities: Activity[]
}> {
  const [users, departments, sites, activities] = await Promise.allSettled([
    getUsersCached(),
    getDepartmentsCached(),
    getSitesCached(),
    getActivitiesCached()
  ])

  return {
    users: users.status === 'fulfilled' ? users.value : [],
    departments: departments.status === 'fulfilled' ? departments.value : [],
    sites: sites.status === 'fulfilled' ? sites.value : [],
    activities: activities.status === 'fulfilled' ? activities.value : []
  }
}
