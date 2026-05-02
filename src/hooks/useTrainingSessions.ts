import { useState, useCallback, useEffect, useRef } from 'react'

import type { TrainingSession } from '@/types/training'
import { getSessionsPaged, type GetSessionsParams } from '@/services/training/sessions'

const DEFAULT_META = {
  totalCount: 0,
  page: 1,
  pageSize: 10,
  totalPages: 0
}

export const useTrainingSessions = (initialParams: GetSessionsParams) => {
  const [data, setData] = useState<TrainingSession[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [params, setParams] = useState<GetSessionsParams>(initialParams)
  const [meta, setMeta] = useState(DEFAULT_META)

  const abortRef = useRef<AbortController | null>(null)

  const fetchSessions = useCallback(async (fetchParams: GetSessionsParams) => {
    abortRef.current?.abort()
    abortRef.current = new AbortController()

    setLoading(true)
    setError(null)

    try {
      const result = await getSessionsPaged(fetchParams)
      const { items } = result

      setData(items)
      setMeta({
        totalCount: result.totalCount,
        page: result.page,
        pageSize: result.pageSize,
        totalPages: result.pageCount ?? 0
      })
    } catch (err: any) {
      if (err.name !== 'CanceledError' && err.code !== 'ERR_CANCELED') {
        setError(err.message || 'Failed to fetch sessions')
      }
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchSessions(params)

return () => abortRef.current?.abort()
  }, [params, fetchSessions])

  const refresh = useCallback(() => {
    fetchSessions(params)
  }, [params, fetchSessions])

  return {
    data,
    loading,
    error,
    params,
    setParams,
    meta,
    refresh
  }
}
