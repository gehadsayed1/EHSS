import { useState, useEffect, useCallback, useRef } from 'react'

import { licenseService } from '@/services/(companyDataModule)/licenseService'
import type { ExternalEntitiesParams, ExternalEntitiesType } from '@/types/smss/companyDataModule/externalEntitiesTypes'

const DEFAULT_META = {
  totalCount: 0,
  page: 1,
  pageSize: 10,
  totalPages: 0
}

export const useExternalEntities = (initialParams: ExternalEntitiesParams) => {
  const [data, setData] = useState<ExternalEntitiesType[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [params, setParams] = useState<ExternalEntitiesParams>({
    Page: 1,
    PageSize: 10,
    ...initialParams
  })

  const [meta, setMeta] = useState(DEFAULT_META)

  const abortRef = useRef<AbortController | null>(null)

  const fetchExternalEntities = useCallback(async (fetchParams: ExternalEntitiesParams) => {
    abortRef.current?.abort()
    abortRef.current = new AbortController()

    setLoading(true)
    setError(null)

    try {
      const response = await licenseService.getPagedLicenses(fetchParams)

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
        setError(err.message || 'Failed to fetch fetchExternalEntities')
      }
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchExternalEntities(params)

    return () => {
      abortRef.current?.abort()
    }
  }, [params, fetchExternalEntities])

  const updateParams = useCallback((updates: Partial<ExternalEntitiesParams>) => {
    setParams(prev => ({ ...prev, ...updates }))
  }, [])

  return {
    data,
    loading,
    error,
    meta,
    params,
    updateParams,
    refetch: () => fetchExternalEntities(params)
  }
}
