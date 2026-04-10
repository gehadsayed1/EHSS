import { useCallback, useEffect, useState } from 'react'

import { getInjuries } from '@/services/incidentService'
import type { Injury } from '@/types/incidents'

export const useInjuries = (incidentId: string) => {
  const [data, setData] = useState<Injury[]>([])
  const [loading, setLoading] = useState(false)

  const fetchInjuries = useCallback(async () => {
    if (!incidentId) {
      setData([])

      return
    }

    setLoading(true)

    try {
      const injuries = await getInjuries(incidentId)

      setData(injuries)
    } catch (error) {
      console.error('Failed to fetch injuries:', error)
    } finally {
      setLoading(false)
    }
  }, [incidentId])

  useEffect(() => {
    fetchInjuries()
  }, [fetchInjuries])

  return {
    data,
    loading,
    refetch: fetchInjuries
  }
}

