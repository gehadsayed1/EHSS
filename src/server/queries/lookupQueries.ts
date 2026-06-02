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
 *   - revalidate: 0 (always fresh) for users and departments — critical for form dropdowns
 *   - revalidate: 300 for sites and activities — change infrequently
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
      next: { revalidate: 0, tags: [CACHE_TAGS.departments] }
    })
    return res?.items ?? []
  } catch (err) {
    console.error('[fetchDepartments] failed:', err)
    return []
  }
}

// ── Users ─────────────────────────────────────────────────────────────────────

export interface UserListResponse {
  data?: User[]
  items?: User[]
  totalCount?: number
}

/**
 * Fetch all active users for form dropdowns (risk owner, responsible party).
 * Uses /Users/paged with a large PageSize to get all users in one call.
 * Tagged with CACHE_TAGS.users — 5-min background refresh.
 *
 * Response shape mirrors what getUsers() (axios) handles:
 *   { data: User[] }  OR  { items: User[] }  OR  User[]
 */
export async function fetchUsers(): Promise<User[]> {
  try {
    const query = buildQuery({ Page: 1, PageSize: 500 })
    const res = await serverFetch<User[] | UserListResponse>(`/Users/paged${query}`, {
      next: { revalidate: 0, tags: [CACHE_TAGS.users] }
    })
    if (Array.isArray(res)) return res
    // Mirror the same fallback chain as getUsers() in usersService.ts
    return (res as UserListResponse)?.data ?? (res as UserListResponse)?.items ?? []
  } catch (err) {
    console.error('[fetchUsers] failed:', err)
    return []
  }
}

export async function fetchSafetyOfficerUsers(): Promise<User[]> {
  try {
    const res = await serverFetch<{ role: string; count: number; users: User[] }>('/Users/get-safety-officer-users', {
      next: { revalidate: 0, tags: [CACHE_TAGS.users] }
    })
    return res?.users ?? []
  } catch (err) {
    console.error('[fetchSafetyOfficerUsers] failed:', err)
    return []
  }
}

export async function fetchSafetyManagerUsers(): Promise<User[]> {
  try {
    const res = await serverFetch<{ role: string; count: number; users: User[] }>('/Users/get-safety-manager-users', {
      next: { revalidate: 0, tags: [CACHE_TAGS.users] }
    })
    return res?.users ?? []
  } catch (err) {
    console.error('[fetchSafetyManagerUsers] failed:', err)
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
