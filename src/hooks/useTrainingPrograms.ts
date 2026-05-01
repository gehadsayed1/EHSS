import { useState, useCallback, useEffect, useRef } from 'react'

import type { TrainingProgram } from '@/types/training'
import { getProgramsPaged, type GetProgramsParams, type PagedResult } from '@/services/training/programs'

const DEFAULT_META = {
  totalCount: 0,
  page: 1,
  pageSize: 10,
  totalPages: 0
}

export const useTrainingPrograms = (initialParams: GetProgramsParams) => {
  const [data, setData] = useState<TrainingProgram[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [params, setParams] = useState<GetProgramsParams>(initialParams)
  const [meta, setMeta] = useState(DEFAULT_META)

  const abortRef = useRef<AbortController | null>(null)

  const fetchPrograms = useCallback(async (fetchParams: GetProgramsParams) => {
    abortRef.current?.abort()
    abortRef.current = new AbortController()

    setLoading(true)
    setError(null)

    try {
      const result = await getProgramsPaged(fetchParams)

      const { items, ...resultMeta } = result

      setData(items)
      setMeta({
        totalCount: result.totalCount,
        page: result.page,
        pageSize: result.pageSize,
        totalPages: result.pageCount
      })
    } catch (err: any) {
      if (err.name !== 'CanceledError' && err.code !== 'ERR_CANCELED') {
        setError(err.message || 'Failed to fetch training programs')
      }
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchPrograms(params)

return () => abortRef.current?.abort()
  }, [params, fetchPrograms])

  const refresh = useCallback(() => {
    return fetchPrograms(params)
  }, [params, fetchPrograms])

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
