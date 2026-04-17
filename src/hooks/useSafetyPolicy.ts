import { useState, useCallback, useEffect, useRef } from 'react'

import type { SafetyPolicy, SafetyPolicyParams } from '@/types/smss/companyDataModule/safetyPolicyTypes'
import safetyPolicyService from '@/services/(companyDataModule)/safetyPolicyServices'

const DEFAULT_META = {
  totalCount: 0,
  page: 1,
  pageSize: 10,
  totalPages: 0
}

export const useSafetyPolicy = (initialParams: SafetyPolicyParams) => {
  const [data, setData] = useState<SafetyPolicy[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [params, setParams] = useState<SafetyPolicyParams>(initialParams)
  const [meta, setMeta] = useState(DEFAULT_META)

  const abortRef = useRef<AbortController | null>(null)

  const fetchPolicies = useCallback(async (fetchParams: SafetyPolicyParams) => {
    abortRef.current?.abort()
    abortRef.current = new AbortController()

    setLoading(true)
    setError(null)

    try {
      const response = (await safetyPolicyService.getPagedPolicies(fetchParams)) as { data: any }

      const { items, totalCount, page, pageSize, totalPages } = response.data

      setData(items || [])
      setMeta({
        totalCount: totalCount || 0,
        page: page || fetchParams.Page || 1,
        pageSize: pageSize || fetchParams.PageSize || 10,
        totalPages: totalPages || 0
      })
    } catch (err: any) {
      if (err.name !== 'CanceledError' && err.code !== 'ERR_CANCELED') {
        setError(err.message || 'Failed to fetch safety policies')
      }
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchPolicies(params)

    return () => {
      abortRef.current?.abort()
    }
  }, [params]) // eslint-disable-line react-hooks/exhaustive-deps

  const updateParams = useCallback((updates: Partial<SafetyPolicyParams>) => {
    setParams(prev => ({ ...prev, ...updates }))
  }, [])

  return {
    data,
    loading,
    error,
    meta,
    params,
    updateParams,
    refetch: () => fetchPolicies(params)
  }
}
