/**
 * Server-only authenticated fetch wrapper.
 *
 * Use this in Server Components, layouts, and server/queries/*.ts files.
 * Do NOT import this in 'use client' files — it calls getServerSession which
 * is server-only. Client-side data fetching continues to use axiosInstance.
 *
 * Usage:
 *   const data = await serverFetch<RiskResponse>('/Risk/paged?Page=1&PageSize=10')
 *   const item = await serverFetch<RiskDataType>(`/Risk/${id}`)
 */

import { cache } from 'react'

import { getServerSession } from 'next-auth'

import { authOptions } from '@/libs/auth'

const getCachedSession = cache(() => getServerSession(authOptions))

// Prefer the server-only API_URL; fall back to the public one for compatibility
const API_BASE = process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL

if (!API_BASE) {
  // Warn at module load time so it's obvious in server logs
  console.warn('[fetchWithAuth] NEXT_PUBLIC_API_URL is not set. Server-side fetches will fail.')
}

export type FetchOptions = Omit<RequestInit, 'headers'> & {

  /** Additional headers merged on top of the defaults */
  headers?: Record<string, string>

  /**
   * Next.js fetch extension.
   * - { revalidate: 0 }   → always fresh / no cache (default for user-specific data)
   * - { revalidate: N }   → ISR-style, revalidate every N seconds
   * - { tags: ['tag'] }   → on-demand revalidation via revalidateTag()
   */
  next?: NextFetchRequestConfig
}

/**
 * Authenticated server-side fetch.
 * Throws on non-2xx responses with a structured error message.
 */
export async function serverFetch<T>(path: string, options: FetchOptions = {}): Promise<T> {
  const session = await getCachedSession()

  // If the session has a refresh error, the token is unusable — throw early
  if (session?.error === 'RefreshAccessTokenError') {
    throw new Error(
      'Session expired: refresh token is invalid. Please log in again.'
    )
  }

  const hasBody = options.body !== undefined && options.body !== null
  const isFormData = options.body instanceof FormData

  const headers: Record<string, string> = {
    ...(hasBody && !isFormData ? { 'Content-Type': 'application/json' } : {}),
    ...(options.headers ?? {})
  }

  if (session?.accessToken) {
    headers['Authorization'] = `Bearer ${session.accessToken}`
  }

  const url = `${API_BASE}${path}`

  // Debug: Log the URL being fetched (only in development)
  if (process.env.NODE_ENV === 'development') {
    console.log(`[serverFetch] Fetching: ${url}`)
  }

  const response = await fetch(url, {
    ...options,

    // next: { revalidate: 0 } is the Next.js 15/16 equivalent of cache: 'no-store'
    next: { revalidate: 0, ...options.next },
    headers
  })

  if (!response.ok) {
    let errorBody: string

    try {
      errorBody = await response.text()
    } catch {
      errorBody = 'Unable to read error response body'
    }

    const errorMessage = `Fetch failed: ${response.status} ${response.statusText} - ${errorBody}`

    // Enhanced error logging in development
    if (process.env.NODE_ENV === 'development') {
      console.error(`[serverFetch] Error:`, {
        url,
        status: response.status,
        statusText: response.statusText,
        errorBody,
        headers: Object.fromEntries(response.headers.entries())
      })
    }

    throw new Error(errorMessage)
  }

  // 204 No Content — return undefined cast to T
  if (response.status === 204) {
    return undefined as T
  }

  return response.json() as Promise<T>
}

/**
 * Build a query string from a params object, omitting undefined/null/empty values.
 *
 * Usage:
 *   buildQuery({ Page: 1, PageSize: 10, SearchTerm: undefined })
 *   → '?Page=1&PageSize=10'
 */
export function buildQuery(params: Record<string, string | number | boolean | undefined | null | (string | number)[]>): string {
  const entries = Object.entries(params).filter(([, v]) => {
    if (v === undefined || v === null) return false
    if (typeof v === 'string' && v === '') return false
    if (Array.isArray(v) && v.length === 0) return false

    return true
  })

  if (entries.length === 0) return ''

  const pairs: [string, string][] = []

  for (const [k, v] of entries) {
    if (Array.isArray(v)) {
      for (const item of v) {
        if (item !== '') {
          pairs.push([k, String(item)])
        }
      }
    } else {
      pairs.push([k, String(v)])
    }
  }

  return '?' + new URLSearchParams(pairs).toString()
}
