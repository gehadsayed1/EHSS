import { useState, useEffect, useCallback, useRef } from 'react'

interface MetaData {
  totalCount: number
  page: number
  pageSize: number
  totalPages: number
}

const DEFAULT_META: MetaData = {
  totalCount: 0,
  page: 1,
  pageSize: 10,
  totalPages: 0
}

export const useGlobalSearch = <T, P extends Record<string, any>>(
  fetchFn: (params: P) => Promise<any>,
  initialParams: P,
  dataSelector?: (res: any) => any //(res) => res.data || res
) => {
  const [data, setData] = useState<T[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [params, setParams] = useState<P>({
    Page: 1,
    PageSize: 10,
    ...initialParams
  })

  const [meta, setMeta] = useState<MetaData>(DEFAULT_META)
  const abortRef = useRef<AbortController | null>(null)

  const fetchData = useCallback(
    async (currentParams: P) => {
      abortRef.current?.abort()
      abortRef.current = new AbortController()

      setLoading(true)
      setError(null)

      try {
        const rawResponse = await fetchFn(currentParams)

        // هنا بنقرر: هل نستخدم الـ response كله ولا جزء منه (response.data)؟
        const response = dataSelector ? dataSelector(rawResponse) : rawResponse

        const { items, totalCount, page, pageSize, totalPages } = response

        setData(items || [])
        setMeta({
          totalCount: totalCount || 0,
          page: page || currentParams.Page || 1,
          pageSize: pageSize || currentParams.PageSize || 10,
          totalPages: totalPages || 0
        })
      } catch (err: any) {
        if (err.name !== 'CanceledError' && err.code !== 'ERR_CANCELED') {
          setError(err.message || 'Failed to fetch data')
        }
      } finally {
        setLoading(false)
      }
    },
    [fetchFn]
  )

  useEffect(() => {
    fetchData(params)

    return () => {
      abortRef.current?.abort()
    }
  }, [params, fetchData])

  const updateParams = useCallback((updates: Partial<P>) => {
    setParams(prev => ({ ...prev, ...updates }))
  }, [])

  return {
    data,
    loading,
    error,
    meta,
    params,
    updateParams,
    refetch: () => fetchData(params)
  }
}
