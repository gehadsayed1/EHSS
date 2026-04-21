/**
 * Server-side lookup/reference data queries.
 * Used by Server Components only — do NOT import in 'use client' files.
 *
 * These are relatively static datasets (departments, users, sites, activities)
 * that are needed to populate form dropdowns. Fetching them server-side means:
 *   - Zero client-side waterfall: form opens with data already available
 *   - No duplicate fetches across form components
 *   - Cache tag wiring so mutations can bust stale data
 *
 * Revalidation strategy:
 *   - revalidate: 300 (5 min background refresh) — these change infrequently
 *   - tags: [...] — immediate invalidation when the domain data changes
 */

import { serverFetch, buildQuery } from '@/server/fetchWithAuth'
import { CACHE_TAGS } from '@/server/cacheTags'
import type { User } from '@/services/usersService'
import type { Site } from '@/services/sitesService'
import type { Activity } from '@/services/activitiesService'

// ── Department ────────────────────────────────────────────────────────────────

export interface Department {
  id: string
  name: string
  nameAr?: string
  description?: string
  descriptionAr?: string
}

export interface DepartmentListResponse {
  items: Department[]
  totalCount: number
}

/**
 * Fetch all active departments for form dropdowns.
 * Tagged with CACHE_TAGS.departments — 5-min background refresh.
 */
export async function fetchDepartments(): Promise<Department[]> {
  try {
    const query = buildQuery({ Page: 1, PageSize: 500 })
    const res = await serverFetch<DepartmentListResponse>(`/Departments/paged${query}`, {
      next: { revalidate: 300, tags: [CACHE_TAGS.departments] }
    })
    return res?.items ?? []
  } catch {
    return []
  }
}

// ── Users ─────────────────────────────────────────────────────────────────────

export interface UserListResponse {
  data?: User[]
  items?: User[]
}

/**
 * Fetch all active users for form dropdowns (risk owner, responsible party).
 * Tagged with CACHE_TAGS.users — 5-min background refresh.
 */
export async function fetchUsers(): Promise<User[]> {
  try {
    const res = await serverFetch<User[] | UserListResponse>('/Users', {
      next: { revalidate: 300, tags: [CACHE_TAGS.users] }
    })
    // Handle both array and wrapped responses
    if (Array.isArray(res)) return res
    return (res as UserListResponse)?.data ?? (res as UserListResponse)?.items ?? []
  } catch {
    return []
  }
}

// ── Sites / Locations ─────────────────────────────────────────────────────────

export interface SiteListResponse {
  items?: Site[]
  data?: Site[]
}

/**
 * Fetch all active sites for the Location dropdown.
 * Tagged with CACHE_TAGS.sites — 5-min background refresh.
 */
export async function fetchSites(): Promise<Site[]> {
  try {
    const query = buildQuery({ Page: 1, PageSize: 500 })
    const res = await serverFetch<SiteListResponse | Site[]>(`/Sites/paged${query}`, {
      next: { revalidate: 300, tags: [CACHE_TAGS.sites] }
    })
    if (Array.isArray(res)) return res
    return (res as SiteListResponse)?.items ?? (res as SiteListResponse)?.data ?? []
  } catch {
    return []
  }
}

// ── Activities ────────────────────────────────────────────────────────────────

/**
 * Fetch all active activities for the Activity dropdown.
 * Tagged with CACHE_TAGS.activities — 5-min background refresh.
 */
export async function fetchActivities(): Promise<Activity[]> {
  try {
    const res = await serverFetch<Activity[]>('/Lookup/activities', {
      next: { revalidate: 300, tags: [CACHE_TAGS.activities] }
    })
    const list = Array.isArray(res) ? res : []
    return list.filter(a => a.isActive).sort((a, b) => a.displayOrder - b.displayOrder)
  } catch {
    return []
  }
}
