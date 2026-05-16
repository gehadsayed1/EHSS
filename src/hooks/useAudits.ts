import { useState, useCallback, useEffect, useRef } from 'react'

import type { AuditsParams, AuditListItemDTO } from '@/services/operations-safety-services/audits/types'
import { getAuditsPaged } from '@/services/operations-safety-services/audits'

const DEFAULT_META = {
  totalCount: 0,
  page: 1,
  pageSize: 10,
  totalPages: 0
}

export const useAudits = (initialParams: AuditsParams = {}) => {
  const [data, setData] = useState<AuditListItemDTO[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [params, setParams] = useState<AuditsParams>({ Page: 1, PageSize: 10, ...initialParams })
  const [meta, setMeta] = useState(DEFAULT_META)

  const abortRef = useRef<AbortController | null>(null)

  const fetchAudits = useCallback(async (fetchParams: AuditsParams) => {
    abortRef.current?.abort()
    abortRef.current = new AbortController()

    setLoading(true)
    setError(null)

    try {
      const result = await getAuditsPaged(fetchParams)

      setData(result.items)
      setMeta({
        totalCount: result.totalCount,
        page: result.page,
        pageSize: result.pageSize,
        totalPages: result.totalPages
      })
    } catch (err: any) {
      if (err.name !== 'CanceledError' && err.code !== 'ERR_CANCELED') {
        setError(err.message || 'Failed to fetch audits')
      }
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchAudits(params)

    return () => {
      abortRef.current?.abort()
    }
  }, [params]) // eslint-disable-line react-hooks/exhaustive-deps

  const updateParams = useCallback((updates: Partial<AuditsParams>) => {
    setParams(prev => {
      const next = { ...prev, ...updates }
      const keys = new Set([...Object.keys(prev), ...Object.keys(next)]) as Set<keyof AuditsParams>

      for (const k of keys) {
        if (prev[k] !== next[k]) return next
      }

      return prev
    })
  }, [])

  return {
    data,
    loading,
    error,
    meta,
    params,
    updateParams,
    refetch: () => fetchAudits(params)
  }
}
