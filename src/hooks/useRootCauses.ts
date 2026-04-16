import { useState, useCallback, useEffect } from 'react'

import type { RootCauseAnalysis } from '@/types/incidents'

export const useRootCauses = (taskId: string, initialData?: RootCauseAnalysis[]) => {
  // Initialize with initialData directly to show data on first render
  const [data, setData] = useState<(RootCauseAnalysis & { id: string })[]>((initialData as any) || [])
  const [loading, setLoading] = useState(false)

  // Sync with initialData whenever it changes (e.g. from parent refresh)
  useEffect(() => {
    if (initialData) {
      setData(initialData as any)
    } else {
      setData(prev => (prev.length > 0 ? [] : prev))
    }
  }, [initialData])


  // Mock refetch to just return existing state
  const refetch = useCallback(async () => {
    setLoading(true)
    setTimeout(() => setLoading(false), 500)
  }, [])

  return { data, loading, refetch }
}
