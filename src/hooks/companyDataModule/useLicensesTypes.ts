import { useState, useEffect, useCallback, useRef } from 'react'

import { licenseService } from '@/services/(companyDataModule)/licenseService'
import type { LicenseTypeParams } from '@/types/smss/companyDataModule/licensesTypes'

const DEFAULT_META = {
  totalCount: 0,
  page: 1,
  pageSize: 10,
  totalPages: 0
}

export const useLicenseTypes = (initialParams: LicenseTypeParams) => {
  const [data, setData] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [params, setParams] = useState<LicenseTypeParams>({
    Page: 1,
    PageSize: 10,
    ...initialParams
  })

  const [meta, setMeta] = useState(DEFAULT_META)

  const abortRef = useRef<AbortController | null>(null)

  const fetchTypes = useCallback(async (fetchParams: LicenseTypeParams) => {
    abortRef.current?.abort()
    abortRef.current = new AbortController()

    setLoading(true)
    setError(null)

    try {
      const response = await licenseService.getLicenseTypes(fetchParams)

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
        setError(err.message || 'Failed to fetch license types')
      }
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchTypes(params)

    return () => {
      abortRef.current?.abort()
    }
  }, [params, fetchTypes])

  const updateParams = useCallback((updates: Partial<LicenseTypeParams>) => {
    setParams(prev => ({ ...prev, ...updates }))
  }, [])

  return {
    data,
    loading,
    error,
    meta,
    params,
    updateParams,
    refetch: () => fetchTypes(params)
  }
}
