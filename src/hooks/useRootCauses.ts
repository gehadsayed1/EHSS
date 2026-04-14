import { useState, useCallback } from 'react'
import type { RootCauseAnalysis } from '@/types/incidents'

export const useRootCauses = (incidentId: string, initialData?: RootCauseAnalysis[]) => {
  // We avoid network fetching because GET throws 405 Method Not Allowed
  const [data, setData] = useState<(RootCauseAnalysis & { id: string })[]>((initialData as any) || [])
  const [loading, setLoading] = useState(false)

  // Mock refetch to just return existing state, as the Drawer needs to be re-opened to get fresh data
  const refetch = useCallback(async () => {
    setLoading(true)
    setTimeout(() => setLoading(false), 500)
    // In a real scenario without GET, we rely on parent refresh or full page reload
  }, [])

  return { data, loading, refetch }
}
