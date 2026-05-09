import { useState, useCallback } from 'react'

/**
 * Container-controlled refresh trigger for inspection list.
 * 
 * This hook encapsulates the refresh pattern to prevent:
 * - Direct refreshKey manipulation
 * - Global refresh state sharing
 * - Indirect refresh chains
 * 
 * Usage: ONLY in domain layer containers
 */
export const useInspectionListRefresh = () => {
  const [refreshTrigger, setRefreshTrigger] = useState(0)

  const triggerRefresh = useCallback(() => {
    // Explicit domain action - NOT a global counter
    setRefreshTrigger(prev => prev + 1)
  }, [])

  return {
    refreshTrigger,
    triggerRefresh
  }
}
