'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

import { useParams, useSearchParams, useRouter } from 'next/navigation'

import { useSession } from 'next-auth/react'

import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import Typography from '@mui/material/Typography'

import { useAppPermission } from '@/hooks/usePermissions'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import AdminSummaryBar from '@/views/smss/admin-tasks/components/AdminSummaryBar'
import AdminTaskTable from '@/views/smss/admin-tasks/components/AdminTaskTable'
import AdminTaskFilters from '@/views/smss/admin-tasks/components/AdminTaskFilters'
import type { UnifiedTaskListResponse } from '@/types/unified-task.types'
import { useDictionary } from '@/contexts/DictionaryContext'
import { toUiPage, parsePage, parsePageSize, buildPageParams } from '@/lib/pagination'
import ExportButton from '@/components/shared/ExportButton'
import { taskListExportColumns } from '@/utils/exportColumns'

interface Props {
  initialData?: UnifiedTaskListResponse
  sessionUserId?: string
  isAdminUser?: boolean
}

const AdminTaskList = ({ initialData, sessionUserId, isAdminUser: isAdminUserProp }: Props) => {
  const { lang } = useParams()
  const dict = useDictionary()
  const t = (dict as any)?.adminTasks?.list ?? {}
  const router = useRouter()
  const searchParams = useSearchParams()
  const { data: session } = useSession()
  const { hasPermission } = useAppPermission()

  const clientRoles = (session?.user?.roles ?? []) as string[]
  const clientIsAdmin = clientRoles.includes('Admin')

  const canViewAll = isAdminUserProp ?? clientIsAdmin ?? hasPermission(PERMISSIONS.USERS.MANAGE_PERMISSIONS)
  const currentUserId = sessionUserId || session?.user?.id || ''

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
  const [userId, setUserId] = useState(() => (canViewAll ? searchParams.get('userId') ?? '' : currentUserId))
  const [departmentId, setDepartmentId] = useState(() => searchParams.get('departmentId') ?? '')
  const [dueDateFrom, setDueDateFrom] = useState(() => searchParams.get('dateFrom') ?? '')
  const [dueDateTo, setDueDateTo] = useState(() => searchParams.get('dateTo') ?? '')
  const [sortBy, setSortBy] = useState(() => searchParams.get('sortBy') ?? 'DueDate')
  const [sortDescending, setSortDescending] = useState(() => searchParams.get('sortDesc') === 'true')
  const [page, setPage] = useState(() => toUiPage(parsePage(Object.fromEntries(searchParams))))
  const [pageSize, setPageSize] = useState(() => parsePageSize(Object.fromEntries(searchParams)))

  const isHydratedRef = useRef(false)
  const prevInitialDataRef = useRef(initialData)

  const effectiveUserId = canViewAll ? userId : currentUserId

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
      if (effectiveUserId) params.userId = effectiveUserId
      if (canViewAll && departmentId) params.departmentId = departmentId
      if (dueDateFrom) params.dueDateFrom = dueDateFrom
      if (dueDateTo) params.dueDateTo = dueDateTo

      const res = await axiosInstance.get<UnifiedTaskListResponse>('/Tasks', { params })

      setData(res.data)
    } catch {
      setData(null)
    } finally {
      setLoading(false)
    }
  }, [sourceTypes, statuses, searchKeyword, effectiveUserId, departmentId, dueDateFrom, dueDateTo, sortBy, sortDescending, page, pageSize, canViewAll])

  useEffect(() => {
    if (isHydratedRef.current) {
      isHydratedRef.current = false

      return
    }

    fetchData()
  }, [fetchData])

  useEffect(() => {
    if (initialData && initialData !== prevInitialDataRef.current) {
      prevInitialDataRef.current = initialData
      setData(initialData)
      isHydratedRef.current = false
    }
  }, [initialData])

  useEffect(() => {
    setPage(0)
  }, [sourceTypes, statuses, searchKeyword, userId, departmentId, dueDateFrom, dueDateTo])

  const syncUrl = useCallback(() => {
    const extra: Record<string, string> = {}

    if (!canViewAll && currentUserId) extra.userId = currentUserId
    if (searchKeyword) extra.search = searchKeyword
    if (sourceTypes.length) extra.sourceTypes = sourceTypes.join(',')
    if (statuses.length) extra.statuses = statuses.join(',')
    if (canViewAll && userId) extra.userId = userId
    if (canViewAll && departmentId) extra.departmentId = departmentId
    if (dueDateFrom) extra.dateFrom = dueDateFrom
    if (dueDateTo) extra.dateTo = dueDateTo
    if (sortBy !== 'DueDate') extra.sortBy = sortBy
    if (sortDescending) extra.sortDesc = 'true'
    const qs = buildPageParams(page, pageSize, extra)

    router.replace(`?${qs}`, { scroll: false })
  }, [searchKeyword, sourceTypes, statuses, userId, departmentId, dueDateFrom, dueDateTo, sortBy, sortDescending, page, pageSize, router, canViewAll, currentUserId])

  useEffect(() => {
    syncUrl()
  }, [syncUrl])

  return (
    <Box sx={{ pb: 6 }}>
      <Box sx={{ mb: 4 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, justifyContent: 'space-between' }}>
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
          <ExportButton
            fetcher={async () => {
              const { default: axiosInstance } = await import('@/libs/axios')
              const res = await axiosInstance.get('/Tasks', { params: { PageSize: 10000 } })
              return res.data?.items || []
            }}
            columns={taskListExportColumns}
            filename='admin-tasks'
            sheetName='Tasks'
            langValue={lang as string}
            permission={PERMISSIONS.EXPORT.ANY}
          />
        </Box>
      </Box>

      {!canViewAll && (
        <Box sx={{ mb: 3 }}>
          <Chip
            icon={<i className='ri-lock-line' style={{ fontSize: 14 }} />}
            label={t.myTasksOnly ?? 'Viewing my tasks only'}
            color='primary'
            variant='outlined'
            size='small'
            sx={{ height: 26, borderRadius: '8px', fontWeight: 600, fontSize: '0.75rem' }}
          />
        </Box>
      )}

      <Box sx={{ mb: 4 }}>
        <AdminSummaryBar data={data?.summary ?? null} loading={loading} />
      </Box>

      <Box sx={{ mb: 3 }}>
        <AdminTaskFilters
          isAdmin={canViewAll}
          sourceTypes={sourceTypes}
          statuses={statuses}
          searchKeyword={searchKeyword}
          userId={canViewAll ? userId : ''}
          departmentId={canViewAll ? departmentId : ''}
          dueDateFrom={dueDateFrom}
          dueDateTo={dueDateTo}
          sortBy={sortBy}
          sortDescending={sortDescending}
          onSourceTypesChange={v => { setSourceTypes(v); setPage(0) }}
          onStatusesChange={v => { setStatuses(v); setPage(0) }}
          onSearchChange={v => { setSearchKeyword(v); setPage(0) }}
          onUserIdChange={v => { setUserId(v); setPage(0) }}
          onDepartmentIdChange={v => { setDepartmentId(v); setPage(0) }}
          onDueDateFromChange={v => { setDueDateFrom(v); setPage(0) }}
          onDueDateToChange={v => { setDueDateTo(v); setPage(0) }}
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