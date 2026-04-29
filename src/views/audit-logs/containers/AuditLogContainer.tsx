'use client'

/**
 * AuditLogContainer — orchestration layer.
 *
 * Data flow:
 *   1. SSR page passes initialData as prop
 *   2. React Query is seeded with initialData via initialData option
 *   3. On first render, React Query serves SSR data instantly (no loading flash)
 *   4. After staleTime (60s), React Query refetches in the background
 *   5. Filter/page changes update the query key → React Query fetches new page
 *   6. placeholderData keeps the previous page visible during transitions
 *
 * QueryClient strategy:
 *   Uses getAuditLogQueryClient() — a module-scoped singleton.
 *   The same instance is returned on every render and every navigation.
 *   Cache is NEVER reset by re-renders.
 *
 * State ownership:
 *   Filters + pagination → URL only (via useAuditLogFilters)
 *   Table data           → React Query only
 *   Sort state           → local useState (not URL, not Redux — sort is ephemeral UI)
 *   Modal / realtime     → Redux only
 */

import { useState, useEffect } from 'react'
import { QueryClientProvider } from '@tanstack/react-query'
import { Alert, Box, Collapse, Snackbar, Typography, Button, Divider } from '@mui/material'
import { useAppDispatch, useAppSelector } from '@/libs/redux/hooks'
import { openLogDetail, closeLogDetail, clearRealtimeQueue } from '../state/auditLogSlice'
import { useAuditLogs } from '../hooks/useAuditLogs'
import { useAuditLogFilters } from '../hooks/useAuditLogFilters'
import { getAuditLogQueryClient } from '../lib/queryClient'
import { useAuditLogTranslations } from '../hooks/useAuditLogTranslations'
import AuditLogTable from '../components/AuditLogTable'
import AuditLogFilters from '../components/AuditLogFilters'
import AuditLogStats from '../components/AuditLogStats'
import AuditLogDetailsModal from '../components/AuditLogDetailsModal'
import AuditLogExportButton from '../components/AuditLogExportButton'
import type { AuditLogPagedResponse } from '../types/auditLog.types'

// ─── Inner component (inside QueryClientProvider) ─────────────────────────────

type InnerProps = {
  initialData?: AuditLogPagedResponse
}

const AuditLogInner = ({ initialData }: InnerProps) => {
  const dispatch = useAppDispatch()
  const selectedLogId = useAppSelector(s => s.auditLog.selectedLogId)
  const newLogsCount = useAppSelector(s => s.auditLog.newLogsCount)

  // ── Filters + pagination — URL is the single source of truth ──
  const { filters, page, pageSize, setFilters, setPage, setPageSize } = useAuditLogFilters()
  const t = useAuditLogTranslations()

  // ── Sort — ephemeral UI state, not persisted to URL ──
  // Sort is not a filter — it doesn't change the dataset, only its order.
  // Keeping it local avoids polluting the URL with non-essential params.
  const [sortBy, setSortBy] = useState('timestamp')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc')

  // ── Stats panel toggle — ephemeral UI state ──
  const [showStats, setShowStats] = useState(false)

  // ── Error toast — local flag so Snackbar can be dismissed ──
  // isError from React Query stays true until the query succeeds.
  // Without a local flag, the Snackbar has no way to close itself
  // because there is no onClose handler that can clear isError.
  const [showErrorToast, setShowErrorToast] = useState(false)

  // React Query — seeded with SSR initialData
  const { data, isFetching, isLoading, isError, refetch } = useAuditLogs({
    page,
    pageSize,
    searchTerm: filters.searchTerm,
    userId: filters.userId,
    entityName: filters.entityName,
    from: filters.from,
    to: filters.to,
    sortBy,
    sortOrder
  })

  // Raise the error toast once when isError transitions to true.
  // Cleared by the Snackbar's onClose — not by isError resetting.
  useEffect(() => {
    if (isError) setShowErrorToast(true)
  }, [isError])

  // SSR initialData is served on first render.
  // After staleTime, React Query refetches in the background.
  // data ?? initialData ensures the table is never empty on first paint.
  const tableData = data ?? initialData

  const handleSortChange = (newSortBy: string, newSortOrder: 'asc' | 'desc') => {
    setSortBy(newSortBy)
    setSortOrder(newSortOrder)
    setPage(0)
  }

  const handleRefresh = () => {
    dispatch(clearRealtimeQueue())
    refetch()
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      {/* ── Page header ── */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 2
        }}
      >
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, mb: 0.5 }}>
            <Box
              sx={{
                width: 36,
                height: 36,
                borderRadius: '10px',
                bgcolor: '#775DD015',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}
            >
              <i className='ri-file-list-3-line' style={{ fontSize: 18, color: '#775DD0' }} />
            </Box>
            <Typography variant='h5' fontWeight={700}>
              {t.page.title}
            </Typography>
          </Box>
          <Typography variant='body2' color='text.secondary' sx={{ ml: 6.25 }}>
            {t.page.subtitle}
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center', flexWrap: 'wrap' }}>
          <Button
            variant='outlined'
            size='small'
            onClick={() => setShowStats(s => !s)}
            startIcon={<i className='ri-bar-chart-line' />}
            sx={{ textTransform: 'none', fontWeight: 600, borderRadius: '10px', height: 40 }}
          >
            {showStats ? t.header.hideStats : t.header.showStats}
          </Button>
          <AuditLogExportButton filters={filters} />
        </Box>
      </Box>

      {/* ── Real-time new logs banner (SignalR placeholder) ── */}
      <Collapse in={newLogsCount > 0}>
        <Alert
          severity='info'
          action={
            <Button size='small' color='inherit' onClick={handleRefresh}>
              {t.banner.refresh}
            </Button>
          }
          sx={{ borderRadius: '10px' }}
        >
          {newLogsCount !== 1
            ? t.banner.newLogsPlural.replace('{count}', String(newLogsCount))
            : t.banner.newLogs.replace('{count}', String(newLogsCount))}
        </Alert>
      </Collapse>

      {/* ── Error state ── */}
      {isError && (
        <Alert severity='error' sx={{ borderRadius: '10px' }}>
          {t.errors.loadFailed}
        </Alert>
      )}

      {/* ── Statistics panel — isolated query, not affected by table interactions ── */}
      <Collapse in={showStats}>
        <AuditLogStats from={filters.from} to={filters.to} />
        <Divider sx={{ mt: 3 }} />
      </Collapse>

      {/* ── Filter bar — URL is the single source of truth ── */}
      <AuditLogFilters
        filters={filters}
        totalRows={tableData?.totalCount ?? 0}
        loading={isFetching}
        onFiltersChange={setFilters}
        onRefresh={handleRefresh}
      />

      {/* ── Table ── */}
      <AuditLogTable
        rows={tableData?.items ?? []}
        totalRows={tableData?.totalCount ?? 0}
        page={page}
        pageSize={pageSize}
        sortBy={sortBy}
        sortOrder={sortOrder}
        isFetching={isLoading}
        onRowClick={id => dispatch(openLogDetail(id))}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
        onSortChange={handleSortChange}
      />

      {/* ── Detail modal ── */}
      <AuditLogDetailsModal logId={selectedLogId} open={!!selectedLogId} onClose={() => dispatch(closeLogDetail())} />

      {/* ── Background refetch error toast ── */}
      {/* showErrorToast is a local flag set when isError becomes true.        */}
      {/* It is cleared by onClose so the Snackbar can actually dismiss.       */}
      {/* Using isError directly would keep the Snackbar open permanently      */}
      {/* because React Query holds isError=true until the query succeeds.     */}
      <Snackbar
        open={showErrorToast}
        autoHideDuration={5000}
        onClose={() => setShowErrorToast(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity='error' variant='filled' onClose={() => setShowErrorToast(false)} sx={{ width: '100%' }}>
          {t.errors.refreshFailed}
        </Alert>
      </Snackbar>
    </Box>
  )
}

// ─── Exported container ───────────────────────────────────────────────────────
// Wraps inner with the module-scoped QueryClientProvider.
// getAuditLogQueryClient() returns the same singleton on every render —
// the QueryClientProvider never receives a new client instance.

type Props = {
  initialData?: AuditLogPagedResponse
}

const AuditLogContainer = ({ initialData }: Props) => (
  <QueryClientProvider client={getAuditLogQueryClient()}>
    <AuditLogInner initialData={initialData} />
  </QueryClientProvider>
)

export default AuditLogContainer
