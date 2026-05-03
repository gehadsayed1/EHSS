import { useState, useCallback, useEffect, useRef } from 'react'

import type { TrainingCertificate } from '@/services/training/certificates'
import { getCertificatesPaged, type GetCertificatesPagedParams } from '@/services/training/certificates'

const DEFAULT_META = {
  totalCount: 0,
  page: 1,
  pageSize: 10,
  totalPages: 0
}

export const useTrainingCertificates = (initialParams: GetCertificatesPagedParams) => {
  const [data, setData] = useState<TrainingCertificate[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [params, setParams] = useState<GetCertificatesPagedParams>(initialParams)
  const [meta, setMeta] = useState(DEFAULT_META)

  const abortRef = useRef<AbortController | null>(null)

  const fetchList = useCallback(async (fetchParams: GetCertificatesPagedParams) => {
    abortRef.current?.abort()
    abortRef.current = new AbortController()

    setLoading(true)
    setError(null)

    try {
      const result = await getCertificatesPaged(fetchParams)

      setData(result.items)
      setMeta({
        totalCount: result.totalCount,
        page: result.page,
        pageSize: result.pageSize,
        totalPages: result.pageCount ?? 0
      })
    } catch (err: unknown) {
      const e = err as { name?: string; code?: string; message?: string }
      if (e.name !== 'CanceledError' && e.code !== 'ERR_CANCELED') {
        setError(e.message || 'Failed to fetch certificates')
      }
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchList(params)

    return () => abortRef.current?.abort()
  }, [params, fetchList])

  const refresh = useCallback(() => {
    fetchList(params)
  }, [params, fetchList])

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
