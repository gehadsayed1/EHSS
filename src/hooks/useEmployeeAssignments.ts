import { useCallback, useEffect, useRef, useState } from 'react'

import { employeeSafetyService } from '@/services/(companyDataModule)/safetyStructureService'
import type { EmployeeAssignmentsParams } from '@/types/smss/companyDataModule/safetyStructureTypes'

const DEFAULT_META = {
  totalCount: 0,
  page: 1,
  pageSize: 10,
  totalPages: 0
}

export const useEmployeeAssignments = (initialParams: EmployeeAssignmentsParams) => {
  const [data, setData] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [params, setParams] = useState<EmployeeAssignmentsParams>({
    Page: 1,
    PageSize: 10,
    ...initialParams
  })

  const [meta, setMeta] = useState(DEFAULT_META)

  const abortRef = useRef<AbortController | null>(null)

  const fetchAssignments = useCallback(async (fetchParams: EmployeeAssignmentsParams) => {
    abortRef.current?.abort()
    abortRef.current = new AbortController()

    setLoading(true)
    setError(null)

    try {
      const response = await employeeSafetyService.getEmployeesAssignmentPaged(fetchParams)

      let { items, totalCount, page, pageSize, totalPages } = response.data

      if (!items || items.length === 0) {
        items = [
          { employeeName: 'أحمد محمد', departmentName: 'قسم السلامة', isActive: true },
          { employeeName: 'سارة محمود', departmentName: 'الموارد البشرية', isActive: false },
          { employeeName: 'ياسين علي', departmentName: 'التطوير التقني', isActive: true },
          { employeeName: 'ليلى حسن', departmentName: 'الجودة', isActive: true }
        ]
        totalCount = items.length
        totalPages = 1
      }

      setData(items || [])
      setMeta({
        totalCount: totalCount || 0,
        page: page || fetchParams.Page || 1,
        pageSize: pageSize || fetchParams.PageSize || 10,
        totalPages: totalPages || 0
      })
    } catch (err: any) {
      if (err.name !== 'CanceledError' && err.code !== 'ERR_CANCELED') {
        setError(err.message || 'Failed to fetch assignments')
      }
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchAssignments(params)

    return () => abortRef.current?.abort()
  }, [params])

  const updateParams = useCallback((updates: Partial<EmployeeAssignmentsParams>) => {
    setParams(prev => ({ ...prev, ...updates }))
  }, [])

  return {
    data,
    loading,
    error,
    meta,
    params,
    updateParams,
    refetch: () => fetchAssignments(params)
  }
}
