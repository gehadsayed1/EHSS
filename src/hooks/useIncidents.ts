import { useState, useCallback, useEffect, useRef } from 'react'

import type { GetIncidentsParams, IncidentListItem, PagedResult } from '@/types/incidents'
import { getIncidentsPaged } from '@/services/incidentService'

const DEFAULT_META: Omit<PagedResult<IncidentListItem>, 'items'> = {
  totalCount: 0,
  page: 1,
  pageSize: 10,
  totalPages: 0
}

export const useIncidents = (initialParams: GetIncidentsParams) => {
  const [data, setData] = useState<IncidentListItem[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [params, setParams] = useState<GetIncidentsParams>(initialParams)
  const [meta, setMeta] = useState(DEFAULT_META)

  // Prevent stale closure issues and double-invocation in Strict Mode
  const abortRef = useRef<AbortController | null>(null)

  const fetchIncidents = useCallback(async (fetchParams: GetIncidentsParams) => {
    // Cancel any in-flight request before starting a new one
    abortRef.current?.abort()
    abortRef.current = new AbortController()

    setLoading(true)
    setError(null)

    try {
      const result = await getIncidentsPaged(fetchParams)
      const { items, ...resultMeta } = result

      setData(items)
      setMeta(resultMeta)
    } catch (err: any) {
      if (err.name !== 'CanceledError' && err.code !== 'ERR_CANCELED') {
        setError(err.message || 'Failed to fetch incidents')
      }
    } finally {
      setLoading(false)
    }
  }, [])

  // Fetch whenever params change (including initial mount)
  useEffect(() => {
    fetchIncidents(params)

    return () => {
      abortRef.current?.abort()
    }
  }, [params]) // eslint-disable-line react-hooks/exhaustive-deps

  // updateParams only updates state — the useEffect above handles the fetch
  const updateParams = useCallback((updates: Partial<GetIncidentsParams>) => {
    setParams(prev => ({ ...prev, ...updates }))
  }, [])

  return {
    data,
    loading,
    error,
    meta,
    params,
    updateParams,
    refetch: () => fetchIncidents(params)
  }
}
