'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

import { useSearchParams, useRouter } from 'next/navigation'

import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'

import AdminSummaryBar from '@/views/smss/admin-tasks/components/AdminSummaryBar'
import AdminTaskTable from '@/views/smss/admin-tasks/components/AdminTaskTable'
import AdminTaskFilters from '@/views/smss/admin-tasks/components/AdminTaskFilters'
import type { UnifiedTaskListResponse } from '@/types/unified-task.types'
import { useDictionary } from '@/contexts/DictionaryContext'
import { toUiPage, parsePage, parsePageSize, buildPageParams } from '@/lib/pagination'

interface Props {
  initialData?: UnifiedTaskListResponse
}

const AdminTaskList = ({ initialData }: Props) => {
  const dict = useDictionary()
  const t = (dict as any)?.adminTasks?.list ?? {}
  const router = useRouter()
  const searchParams = useSearchParams()

  const [data, setData] = useState<UnifiedTaskListResponse | null>(initialData ?? null)
  const [loading, setLoading] = useState(false)

  const [sourceTypes, setSourceTypes] = useState<number[]>(() => {
    const raw = searchParams.get('sourceTypes')

    return raw ? raw.split(',').map(Number) : []
  })
  const [statuses, setStatuses] = useState<number[]>(() => {
    const raw = searchParams.get('statuses')

    return raw ? raw.split(',').map(Number) : []
  })
  const [searchKeyword, setSearchKeyword] = useState(() => searchParams.get('search') ?? '')
  const [userId, setUserId] = useState(() => searchParams.get('userId') ?? '')
  const [departmentId, setDepartmentId] = useState(() => searchParams.get('departmentId') ?? '')
  const [sortBy, setSortBy] = useState(() => searchParams.get('sortBy') ?? 'DueDate')
  const [sortDescending, setSortDescending] = useState(() => searchParams.get('sortDesc') === 'true')
  const [page, setPage] = useState(() => toUiPage(parsePage(Object.fromEntries(searchParams))))
  const [pageSize, setPageSize] = useState(() => parsePageSize(Object.fromEntries(searchParams)))

  const hasHydratedRef = useRef(initialData !== undefined)
  const prevInitialDataRef = useRef(initialData)

  const fetchData = useCallback(async () => {
    setLoading(true)

    try {
      const { default: axiosInstance } = await import('@/libs/axios')

      const params: Record<string, string | number | boolean> = {
        sortBy,
        sortDescending,
        pageNumber: page + 1,
        pageSize
      }

      if (sourceTypes.length) params.sourceTypes = sourceTypes.join(',')
      if (statuses.length) params.statuses = statuses.join(',')
      if (searchKeyword) params.searchKeyword = searchKeyword
      if (userId) params.userId = userId
      if (departmentId) params.departmentId = departmentId

      const res = await axiosInstance.get<UnifiedTaskListResponse>('/Tasks', { params })

      setData(res.data)
    } catch {
      setData(null)
    } finally {
      setLoading(false)
    }
  }, [sourceTypes, statuses, searchKeyword, userId, departmentId, sortBy, sortDescending, page, pageSize])

  useEffect(() => {
    if (hasHydratedRef.current) {
      hasHydratedRef.current = false

      return
    }
    fetchData()
  }, [fetchData])

  useEffect(() => {
    if (initialData && initialData !== prevInitialDataRef.current) {
      prevInitialDataRef.current = initialData
      setData(initialData)
      hasHydratedRef.current = false
    }
  }, [initialData])

  useEffect(() => {
    setPage(0)
  }, [sourceTypes, statuses, searchKeyword, userId, departmentId])

  const syncUrl = useCallback(() => {
    const extra: Record<string, string> = {}
    if (searchKeyword) extra.search = searchKeyword
    if (sourceTypes.length) extra.sourceTypes = sourceTypes.join(',')
    if (statuses.length) extra.statuses = statuses.join(',')
    if (userId) extra.userId = userId
    if (departmentId) extra.departmentId = departmentId
    if (sortBy !== 'DueDate') extra.sortBy = sortBy
    if (sortDescending) extra.sortDesc = 'true'
    const qs = buildPageParams(page, pageSize, extra)

    router.replace(`?${qs}`, { scroll: false })
  }, [searchKeyword, sourceTypes, statuses, userId, departmentId, sortBy, sortDescending, page, pageSize, router])

  useEffect(() => {
    if (hasHydratedRef.current) return
    syncUrl()
  }, [syncUrl])

  return (
    <Box sx={{ pb: 6 }}>
      <Box sx={{ mb: 4 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box
            sx={{
              width: 48,
              height: 48,
              borderRadius: 2,
              bgcolor: '#1E88E515',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <i className='ri-radar-line' style={{ fontSize: 26, color: '#1E88E5' }} />
          </Box>
          <Box>
            <Typography variant='h4' fontWeight={800}>
              {t.title ?? 'Task Tracking'}
            </Typography>
            <Typography variant='body2' color='text.secondary'>
              {t.subtitle ?? 'Monitor and track tasks across all modules'}
            </Typography>
          </Box>
        </Box>
      </Box>

      <Box sx={{ mb: 4 }}>
        <AdminSummaryBar data={data?.summary ?? null} loading={loading} />
      </Box>

      <Box sx={{ mb: 3 }}>
        <AdminTaskFilters
          sourceTypes={sourceTypes}
          statuses={statuses}
          searchKeyword={searchKeyword}
          userId={userId}
          departmentId={departmentId}
          sortBy={sortBy}
          sortDescending={sortDescending}
          onSourceTypesChange={v => { setSourceTypes(v); setPage(0) }}
          onStatusesChange={v => { setStatuses(v); setPage(0) }}
          onSearchChange={v => { setSearchKeyword(v); setPage(0) }}
          onUserIdChange={v => { setUserId(v); setPage(0) }}
          onDepartmentIdChange={v => { setDepartmentId(v); setPage(0) }}
          onSortByChange={v => { setSortBy(v); setPage(0) }}
          onSortDescendingChange={v => { setSortDescending(v); setPage(0) }}
        />
      </Box>

      <AdminTaskTable
        items={data?.items ?? []}
        totalCount={data?.totalCount ?? 0}
        page={page}
        pageSize={pageSize}
        loading={loading}
        onPageChange={setPage}
        onRowsPerPageChange={ps => { setPageSize(ps); setPage(0) }}
      />
    </Box>
  )
}

export default AdminTaskList