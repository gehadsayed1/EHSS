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
 *
 * SignalR:
 *   useAuditLogRealtime() is called here — inside the QueryClientProvider —
 *   so it has access to the module-scoped QueryClient for cache invalidation.
 *   The hook starts on mount and stops on unmount. No global side effects.
 */

import { useState, useEffect, useCallback } from 'react'

import { QueryClientProvider } from '@tanstack/react-query'
import { Alert, Box, Collapse, Snackbar, Typography, Button, Divider, Tooltip, LinearProgress } from '@mui/material'

import { useAppDispatch, useAppSelector } from '@/libs/redux/hooks'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

import { openLogDetail, closeLogDetail, clearRealtimeQueue } from '../state/auditLogSlice'
import { useAuditLogs, AUDIT_LOG_POLL_INTERVAL } from '../hooks/useAuditLogs'
import { useAuditLogFilters } from '../hooks/useAuditLogFilters'
import { useAuditLogRealtime } from '../hooks/useAuditLogRealtime'
import { getAuditLogQueryClient } from '../lib/queryClient'
import { auditLogKeys } from '../lib/queryKeys'
import { useAuditLogTranslations } from '../hooks/useAuditLogTranslations'
import AuditLogTable from '../components/AuditLogTable'
import AuditLogFilters from '../components/AuditLogFilters'
import AuditLogStats from '../components/AuditLogStats'
import AuditLogDetailsModal from '../components/AuditLogDetailsModal'
import type { AuditLogPagedResponse, AuditLog } from '../types/auditLog.types'
import { getAuditLogs } from '../services/auditLog.api'
import ExportButton from '@/components/shared/ExportButton'
import { auditLogExportColumns } from '@/utils/exportColumns'

// ─── Connection status badge ──────────────────────────────────────────────────

const STATUS_CONFIG = {
  connected: { color: '#00E396', label: 'Live', icon: 'ri-wifi-line' },
  connecting: { color: '#FEB019', label: 'Connecting…', icon: 'ri-loader-4-line' },
  reconnecting: { color: '#FEB019', label: 'Reconnecting…', icon: 'ri-loader-4-line' },
  disconnected: { color: '#FF4560', label: 'Offline', icon: 'ri-wifi-off-line' }
} as const

type StatusKey = keyof typeof STATUS_CONFIG

const RealtimeStatusBadge = ({ status }: { status: StatusKey }) => {
  const cfg = STATUS_CONFIG[status]

  
return (
    <Tooltip title={`Real-time updates: ${cfg.label}`} arrow>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 0.6,
          px: 1.25,
          py: 0.4,
          borderRadius: '20px',
          border: '1px solid',
          borderColor: cfg.color,
          bgcolor: `${cfg.color}18`,
          cursor: 'default',
          userSelect: 'none'
        }}
      >
        <Box
          sx={{
            width: 7,
            height: 7,
            borderRadius: '50%',
            bgcolor: cfg.color,

            // Pulse animation only when connected
            ...(status === 'connected' && {
              animation: 'rtPulse 2s ease-in-out infinite'
            })
          }}
        />
        <Typography variant='caption' fontWeight={700} sx={{ color: cfg.color, fontSize: '0.7rem' }}>
          {cfg.label}
        </Typography>
      </Box>
    </Tooltip>
  )
}

// ─── Inner component (inside QueryClientProvider) ─────────────────────────────

type InnerProps = {
  initialData?: AuditLogPagedResponse
}

const AuditLogInner = ({ initialData }: InnerProps) => {
  const dispatch = useAppDispatch()
  const selectedLogId = useAppSelector(s => s.auditLog.selectedLogId)
  const newLogsCount = useAppSelector(s => s.auditLog.newLogsCount)

  // ── SignalR — starts here, stops on unmount, zero global side effects ──
  const { status: realtimeStatus } = useAuditLogRealtime()

  // ── Filters + pagination — URL is the single source of truth ──
  const { filters, page, pageSize, setFilters, setPage, setPageSize } = useAuditLogFilters()
  const t = useAuditLogTranslations()

  // ── Sort — ephemeral UI state, not persisted to URL ──
  const [sortBy, setSortBy] = useState('timestamp')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc')

  // ── Stats panel toggle — ephemeral UI state ──
  const [showStats, setShowStats] = useState(false)

  // ── Error toast — local flag so Snackbar can be dismissed ──
  const [showErrorToast, setShowErrorToast] = useState(false)

  // ── Countdown to next auto-refresh ───────────────────────────────────────
  // Counts down from POLL_INTERVAL to 0, resets on every successful refetch.
  const POLL_SECS = AUDIT_LOG_POLL_INTERVAL / 1000
  const [countdown, setCountdown] = useState(POLL_SECS)

  // React Query — seeded with SSR initialData, auto-polls every 30s
  const { data, isFetching, isError, refetch, dataUpdatedAt } = useAuditLogs({
    page,
    pageSize,
    searchTerm: filters.searchTerm,
    userId: filters.userId,
    entityName: filters.entityName,
    from: filters.from,
    to: filters.to,
    isSuccess: filters.isSuccess,
    sortBy,
    sortOrder
  })

  // Reset countdown whenever React Query successfully fetches fresh data
  useEffect(() => {
    setCountdown(POLL_SECS)
  }, [dataUpdatedAt, POLL_SECS])

  // Tick the countdown down every second
  useEffect(() => {
    const id = setInterval(() => {
      setCountdown(prev => (prev <= 1 ? POLL_SECS : prev - 1))
    }, 1000)

    
return () => clearInterval(id)
  }, [POLL_SECS])

  useEffect(() => {
    if (isError) setShowErrorToast(true)
  }, [isError])

  const tableData = data ?? initialData

  const handleSortChange = (newSortBy: string, newSortOrder: 'asc' | 'desc') => {
    setSortBy(newSortBy)
    setSortOrder(newSortOrder)
    setPage(0)
  }

  const handleRefresh = useCallback(() => {
    dispatch(clearRealtimeQueue())
    getAuditLogQueryClient().invalidateQueries({ queryKey: auditLogKeys.lists() })
    refetch()
    setCountdown(POLL_SECS)
  }, [dispatch, refetch, POLL_SECS])

  // Progress bar value: 100 = just refreshed, 0 = about to refresh
  const progressValue = (countdown / POLL_SECS) * 100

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
          {/* Real-time connection status badge */}
          <RealtimeStatusBadge status={realtimeStatus} />

          {/* Auto-refresh countdown */}
          <Tooltip title={`Auto-refreshes every ${POLL_SECS}s`} arrow>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 0.75,
                px: 1.25,
                py: 0.4,
                borderRadius: '20px',
                border: '1px solid',
                borderColor: 'divider',
                bgcolor: 'action.hover',
                cursor: 'default',
                minWidth: 90
              }}
            >
              <i className='ri-refresh-line' style={{ fontSize: 13, opacity: 0.5 }} />
              <Box sx={{ flex: 1 }}>
                <Typography variant='caption' color='text.secondary' fontWeight={600} sx={{ fontSize: '0.7rem' }}>
                  {isFetching ? 'Refreshing…' : `Next in ${countdown}s`}
                </Typography>
                <LinearProgress
                  variant={isFetching ? 'indeterminate' : 'determinate'}
                  value={progressValue}
                  sx={{
                    height: 2,
                    borderRadius: 1,
                    mt: 0.25,
                    bgcolor: 'divider',
                    '& .MuiLinearProgress-bar': { bgcolor: '#775DD0' }
                  }}
                />
              </Box>
            </Box>
          </Tooltip>

          <Button
            variant='outlined'
            size='small'
            onClick={() => setShowStats(s => !s)}
            startIcon={<i className='ri-bar-chart-line' />}
            sx={{ textTransform: 'none', fontWeight: 600, borderRadius: '10px', height: 40 }}
          >
            {showStats ? t.header.hideStats : t.header.showStats}
          </Button>
          <PermissionGate permission={PERMISSIONS.AUDIT_LOG.EXPORT}>
            <ExportButton
              fetcher={async () => {
                const result = await getAuditLogs({ Page: 1, PageSize: 10000 })
                return result.items ?? []
              }}
              columns={auditLogExportColumns}
              filename="Audit_Logs"
              sheetName="Audit Logs"
              title="Audit Logs"
              langValue={document.documentElement.lang}
            />
          </PermissionGate>
        </Box>
      </Box>

      {/* ── Real-time new logs banner ── */}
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

      {/* ── Statistics panel ── */}
      <Collapse in={showStats}>
        <AuditLogStats from={filters.from} to={filters.to} />
        <Divider sx={{ mt: 3 }} />
      </Collapse>

      {/* ── Filter bar ── */}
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
        isFetching={isFetching}
        onRowClick={id => dispatch(openLogDetail(id))}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
        onSortChange={handleSortChange}
      />

      {/* ── Detail modal ── */}
      <AuditLogDetailsModal logId={selectedLogId} open={!!selectedLogId} onClose={() => dispatch(closeLogDetail())} />

      {/* ── Background refetch error toast ── */}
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

      {/* ── Keyframes for the live pulse dot ── */}
      <style>{`
        @keyframes rtPulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50%       { opacity: 0.4; transform: scale(1.4); }
        }
      `}</style>
    </Box>
  )
}

// ─── Exported container ───────────────────────────────────────────────────────

type Props = {
  initialData?: AuditLogPagedResponse
}

const AuditLogContainer = ({ initialData }: Props) => (
  <QueryClientProvider client={getAuditLogQueryClient()}>
    <AuditLogInner initialData={initialData} />
  </QueryClientProvider>
)

export default AuditLogContainer
