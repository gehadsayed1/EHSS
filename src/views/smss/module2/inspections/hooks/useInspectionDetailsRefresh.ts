import { useState, useCallback } from 'react'

/**
 * Container-controlled refresh trigger for inspection details.
 * 
 * This hook encapsulates the refresh pattern to prevent:
 * - Direct refreshKey manipulation
 * - Global refresh state sharing
 * - Cross-component refresh coupling
 * 
 * Usage: ONLY in InspectionDetailsContainer
 */
export const useInspectionDetailsRefresh = () => {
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
