import { useState, useEffect, useCallback, useRef } from 'react'

import { licenseService } from '@/services/(companyDataModule)/licenseService'
import type { LicenseParams } from '@/types/smss/companyDataModule/licensesTypes'

const DEFAULT_META = {
  totalCount: 0,
  page: 1,
  pageSize: 10,
  totalPages: 0
}

export const useLicenses = (initialParams: LicenseParams) => {
  const [data, setData] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [params, setParams] = useState<LicenseParams>({
    Page: 1,
    PageSize: 10,
    ...initialParams
  })

  const [meta, setMeta] = useState(DEFAULT_META)

  const abortRef = useRef<AbortController | null>(null)

  const fetchLicenses = useCallback(async (fetchParams: LicenseParams) => {
    abortRef.current?.abort()
    abortRef.current = new AbortController()

    setLoading(true)
    setError(null)

    try {
      const response = await licenseService.getPagedLicenses(fetchParams)

      console.log(response)

      const { items, totalCount, page, pageSize, totalPages } = response

      console.log(items)
      setData(items || [])
      setMeta({
        totalCount: totalCount || 0,
        page: page || fetchParams.Page || 1,
        pageSize: pageSize || fetchParams.PageSize || 10,
        totalPages: totalPages || 0
      })
    } catch (err: any) {
      if (err.name !== 'CanceledError' && err.code !== 'ERR_CANCELED') {
        setError(err.message || 'Failed to fetch licenses')
      }
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchLicenses(params)

    return () => {
      abortRef.current?.abort()
    }
  }, [params, fetchLicenses])

  const updateParams = useCallback((updates: Partial<LicenseParams>) => {
    setParams(prev => ({ ...prev, ...updates }))
  }, [])

  return {
    data,
    loading,
    error,
    meta,
    params,
    updateParams,
    refetch: () => fetchLicenses(params)
  }
}
