import { useState, useCallback, useEffect } from 'react'

import { getCorrectiveActions } from '@/services/incident'
import type { CorrectiveAction, CorrectiveActionPagedResponse } from '@/types/incidents'

export const useCorrectiveActions = (params: {
  incidentId?: string
  investigationTaskId?: string
  page?: number
  pageSize?: number
}) => {
  const [data, setData] = useState<CorrectiveActionPagedResponse | CorrectiveAction[] | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<any>(null)

  const fetchActions = useCallback(async () => {
    if (!params.incidentId && !params.investigationTaskId) return

    setLoading(true)
    setError(null)

    try {
      const response = await getCorrectiveActions(params)

      setData(response)
    } catch (err) {
      setError(err)
    } finally {
      setLoading(false)
    }
  }, [params.incidentId, params.investigationTaskId, params.page, params.pageSize])

  useEffect(() => {
    fetchActions()
  }, [fetchActions])

  return {
    data,
    loading,
    error,
    refetch: fetchActions,
    items: Array.isArray(data) ? data : data?.items || [],
    totalCount: Array.isArray(data) ? data.length : data?.totalCount || 0
  }
}
