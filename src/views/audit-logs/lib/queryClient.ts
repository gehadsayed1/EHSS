/**
 * Module-scoped QueryClient singleton for the Audit Logs module.
 *
 * CRITICAL: This QueryClient is created ONCE per module lifetime, not per component render.
 * It is NOT shared with the rest of the app — it is scoped to audit-logs only.
 *
 * Why singleton?
 *   - Prevents cache reset on component re-render
 *   - Survives navigation within the module
 *   - Ensures stable query key resolution
 *   - No memory leaks from abandoned QueryClient instances
 *
 * Usage:
 *   import { getAuditLogQueryClient } from '../lib/queryClient'
 *   const queryClient = getAuditLogQueryClient()
 */

import { QueryClient } from '@tanstack/react-query'

let _queryClient: QueryClient | null = null

/**
 * Get or create the module-scoped QueryClient singleton.
 * Safe to call multiple times — always returns the same instance.
 */
export function getAuditLogQueryClient(): QueryClient {
  if (!_queryClient) {
    _queryClient = new QueryClient({
      defaultOptions: {
        queries: {
          staleTime: 60_000, // 60 seconds
          refetchOnWindowFocus: false,
          retry: 1
        }
      }
    })
  }

  
return _queryClient
}

/**
 * Reset the QueryClient singleton.
 * Only used in tests or when the module is fully unmounted.
 * DO NOT call this in production code.
 */
export function resetAuditLogQueryClient(): void {
  _queryClient = null
}
