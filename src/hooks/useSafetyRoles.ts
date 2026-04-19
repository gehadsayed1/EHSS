import { useState, useCallback, useEffect, useRef } from 'react'

import type { SafetyRole, SafetyRolesParams } from '@/types/smss/companyDataModule/safetyStructureTypes'
import { safetyRolesService } from '@/services/(companyDataModule)/safetyStructureService'

const DEFAULT_META = {
  totalCount: 0,
  page: 1,
  pageSize: 10,
  totalPages: 0
}

export const useSafetyRoles = (initialParams: SafetyRolesParams) => {
  const [data, setData] = useState<SafetyRole[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [params, setParams] = useState<SafetyRolesParams>({
    Page: 1,
    PageSize: 10,
    ...initialParams
  })

  const [meta, setMeta] = useState(DEFAULT_META)

  const abortRef = useRef<AbortController | null>(null)

  const fetchRoles = useCallback(async (fetchParams: SafetyRolesParams) => {
    abortRef.current?.abort()
    abortRef.current = new AbortController()

    setLoading(true)
    setError(null)

    try {
      const response = (await safetyRolesService.getRolesPaged(fetchParams)) as { data: any }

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
        setError(err.message || 'Failed to fetch safety roles')
      }
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchRoles(params)

    return () => {
      abortRef.current?.abort()
    }
  }, [params]) // eslint-disable-line react-hooks/exhaustive-deps

  const updateParams = useCallback((updates: Partial<SafetyRolesParams>) => {
    setParams(prev => ({ ...prev, ...updates }))
  }, [])

  return {
    data,
    loading,
    error,
    meta,
    params,
    updateParams,
    refetch: () => fetchRoles(params)
  }
}
