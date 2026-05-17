import { useState, useCallback, useEffect, useRef } from 'react'

import type { AuditFinding } from '@/services/operations-safety-services/audits/types'
import { getAuditFindingsPaged } from '@/services/operations-safety-services/audits'

interface AuditFindingsParams {
  auditId?: string
  assigneeId?: string
  status?: string
  Page?: number
  PageSize?: number
  SearchTerm?: string
}

const DEFAULT_META = {
  totalCount: 0,
  page: 1,
  pageSize: 10,
  totalPages: 0
}

export const useAuditFindings = (initialParams: AuditFindingsParams = {}) => {
  const [data, setData] = useState<AuditFinding[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [params, setParams] = useState<AuditFindingsParams>({ Page: 1, PageSize: 10, ...initialParams })
  const [meta, setMeta] = useState(DEFAULT_META)

  const abortRef = useRef<AbortController | null>(null)

  const fetchFindings = useCallback(async (fetchParams: AuditFindingsParams) => {
    abortRef.current?.abort()
    abortRef.current = new AbortController()

    setLoading(true)
    setError(null)

    try {
      const result = await getAuditFindingsPaged(fetchParams)

      setData(result.items)
      setMeta({
        totalCount: result.totalCount,
        page: result.page,
        pageSize: result.pageSize,
        totalPages: result.totalPages
      })
    } catch (err: any) {
      if (err.name !== 'CanceledError' && err.code !== 'ERR_CANCELED') {
        setError(err.message || 'Failed to fetch audit findings')
      }
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchFindings(params)

    return () => {
      abortRef.current?.abort()
    }
  }, [params, fetchFindings])

  const updateParams = useCallback((updates: Partial<AuditFindingsParams>) => {
    setParams(prev => {
      const next = { ...prev, ...updates }

      // Basic shallow comparison to avoid redundant updates
      const keys = new Set([...Object.keys(prev), ...Object.keys(next)]) as Set<keyof AuditFindingsParams>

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
    refetch: () => fetchFindings(params)
  }
}
