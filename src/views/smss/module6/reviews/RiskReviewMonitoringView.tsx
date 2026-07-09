'use client'

import { useState, useEffect, useCallback, useRef } from 'react'

import { useRouter, useSearchParams } from 'next/navigation'

import {
  Box,
  Typography,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Tooltip,
  TextField,
  TablePagination,
  CircularProgress,
  Alert,
  Snackbar
} from '@mui/material'

import { getAllReviewsPaged } from '@/services/riskReviewService'
import type { RiskReviewResponse } from '@/services/riskReviewService'
import { useRiskTranslations } from '@/hooks/useRiskTranslations'
import { useDictionary } from '@/contexts/DictionaryContext'
import type { ReviewPagedResponse } from '@/server/queries/reviewQueries'
import { RiskStatus } from '@/types/risk/enums'
import { deleteReviewAction } from '@/server/actions/reviewActions'
import { toUiPage, toUrlPage, parsePage, parsePageSize, DEFAULT_PAGE_SIZE } from '@/lib/pagination'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import ExportButton from '@/components/shared/ExportButton'
import { reviewExportColumns } from '@/utils/exportColumns'

type RiskReviewMonitoringViewProps = {

  /**
   * Optional server-side pre-fetched first page of reviews.
   * When provided, the component skips its own initial getAllReviewsPaged() call.
   * Subsequent filter/page changes still run client-side as before.
   */
  initialData?: ReviewPagedResponse
}

const RiskReviewMonitoringView = ({ initialData }: RiskReviewMonitoringViewProps = {}) => {
  const router = useRouter()
  const searchParams = useSearchParams()
  const t = useRiskTranslations()
  const m = t?.review?.monitoring
  const dictionary = useDictionary()
  const [items, setItems] = useState<RiskReviewResponse[]>(initialData?.items ?? [])
  const [totalCount, setTotalCount] = useState(initialData?.totalCount ?? 0)
  const [page, setPage] = useState(() => toUiPage(parsePage(Object.fromEntries(searchParams))))
  const [pageSize, setPageSize] = useState(() => parsePageSize(Object.fromEntries(searchParams)))
  const [loading, setLoading] = useState(!initialData)
  const [search, setSearch] = useState(() => searchParams.get('SearchTerm') || '')

  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success'
  })

  // Track whether we've already hydrated from server-provided initialData.
  // useRef so the guard never triggers a re-render.
  const hasHydratedRef = useRef(!!initialData)
  const prevInitialDataRef = useRef(initialData)

  // When the server re-renders with new initialData (e.g. after a locale switch),
  // sync it directly into state so the table updates without a client fetch.
  useEffect(() => {
    if (initialData && initialData !== prevInitialDataRef.current) {
      prevInitialDataRef.current = initialData
      setItems(initialData.items ?? [])
      setTotalCount(initialData.totalCount ?? 0)
      hasHydratedRef.current = false
    }
  }, [initialData])

  const fetchData = useCallback(async () => {
    setLoading(true)

    try {
      const res = await getAllReviewsPaged({
        Page: toUrlPage(page),
        PageSize: pageSize,
        SearchTerm: search || undefined
      })

      setItems(res.items || [])
      setTotalCount(res.totalCount || 0)
    } catch {
      setSnackbar({ open: true, message: t?.review?.snackbar?.loadFailed ?? '...', severity: 'error' })
    } finally {
      setLoading(false)
    }
  }, [page, pageSize, search])

  useEffect(() => {
    if (hasHydratedRef.current) {
      hasHydratedRef.current = false
      
return
    }

    fetchData()
  }, [page, pageSize, search])

  // ── URL sync (state → URL only) ──
  useEffect(() => {
    if (hasHydratedRef.current) return
    const params = new URLSearchParams()

    if (search) params.set('SearchTerm', search)
    if (page > 0) params.set('page', String(toUrlPage(page)))
    if (pageSize !== DEFAULT_PAGE_SIZE) params.set('pageSize', String(pageSize))
    router.replace(`?${params.toString()}`, { scroll: false })
  }, [search, page, pageSize])

  const handleDelete = async (review: RiskReviewResponse) => {
    if (!window.confirm('Delete this review?')) return

    try {
      const result = await deleteReviewAction(review.id)

      if (!result.success) throw new Error(result.error)
      setSnackbar({ open: true, message: t?.review?.snackbar?.deleted ?? '...', severity: 'success' })
      fetchData()
    } catch {
      setSnackbar({ open: true, message: t?.review?.snackbar?.deleteFailed ?? '...', severity: 'error' })
    }
  }

  return (
    <Box>
      <Box
        sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3, flexWrap: 'wrap', gap: 2 }}
      >
        <Box>
          <Typography variant='h5' fontWeight={700}>
            {m?.title}
          </Typography>
          <Typography variant='body2' color='text.secondary'>
            {m?.subtitle}
          </Typography>
        </Box>
        <ExportButton
          fetcher={() => getAllReviewsPaged({ Page: 1, PageSize: 10000 }).then(r => r.items || [])}
          columns={reviewExportColumns}
          filename='risk-reviews'
          sheetName='Risk Reviews'
          title='Risk Review & Monitoring Report'
          rtl={document.documentElement.lang === 'ar'}
          permission={PERMISSIONS.EXPORT.ANY}
        />
        <IconButton onClick={fetchData} size='small' sx={{ color: 'text.secondary' }}>
          <i className='ri-refresh-line' />
        </IconButton>
      </Box>

      <Box sx={{ mb: 3 }}>
        <TextField
          size='small'
          placeholder={m?.searchPlaceholder}
          value={search}
          onChange={e => {
            setSearch(e.target.value)
            setPage(0)
          }}
          InputProps={{
            startAdornment: (
              <i className='ri-search-line' style={{ marginRight: 8, color: 'var(--mui-palette-text-disabled)' }} />
            )
          }}
          sx={{ minWidth: 280 }}
        />
      </Box>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress />
        </Box>
      ) : items.length === 0 ? (
        <Box
          sx={{
            textAlign: 'center',
            py: 8,
            border: '2px dashed',
            borderColor: 'divider',
            borderRadius: 2,
            bgcolor: 'action.hover'
          }}
        >
          <i className='ri-search-eye-line' style={{ fontSize: 48, color: 'var(--mui-palette-text-disabled)' }} />
          <Typography variant='h6' color='text.secondary' sx={{ mt: 2, mb: 1 }}>
            {m?.noReviews}
          </Typography>
          <Typography variant='body2' color='text.disabled'>
            {m?.noReviewsHint}
          </Typography>
        </Box>
      ) : (
        <>
          <TableContainer
            component={Paper}
            elevation={0}
            sx={{ border: '1px solid', borderColor: 'grey.300', borderRadius: 0, overflow: 'hidden' }}
          >
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: 'action.hover' }}>
                  {[
                    m?.columns?.risk,
                    m?.columns?.reviewDate,
                    m?.columns?.reviewedBy,
                    m?.columns?.effectiveness,
                    m?.columns?.notes,
                    m?.columns?.requiresUpdate,
                    m?.columns?.nextReview,
                    m?.columns?.status
                  ].map(col => (
                    <TableCell key={col} sx={{ fontWeight: 600, fontSize: '0.875rem', py: 2 }}>
                      {col}
                    </TableCell>
                  ))}
                  <TableCell sx={{ fontWeight: 600, fontSize: '0.875rem', py: 2 }} align='center'>
                    {m?.columns?.actions}
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {items.map((r, i) => (
                  <TableRow
                    key={r.id ?? i}
                    sx={{ '&:hover': { bgcolor: 'action.hover' }, '&:last-child td': { border: 0 } }}
                  >
                    <TableCell sx={{ py: 2 }}>
                      <Typography variant='body2' fontWeight={600}>
                        {r.riskNumber || '—'}
                      </Typography>
                      {r.riskTitle && (
                        <Typography variant='caption' color='text.secondary'>
                          {r.riskTitle}
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell sx={{ py: 2 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <i
                          className='ri-calendar-line'
                          style={{ color: 'var(--mui-palette-text-disabled)', fontSize: 14 }}
                        />
                        <Typography variant='body2' sx={{ fontSize: '0.82rem' }}>
                          {new Date(r.reviewDate).toLocaleDateString()}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell sx={{ py: 2 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <Box
                          sx={{
                            width: 28,
                            height: 28,
                            borderRadius: '50%',
                            background:
                              'linear-gradient(135deg, var(--mui-palette-primary-main), var(--mui-palette-primary-dark))',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0
                          }}
                        >
                          <Typography sx={{ color: '#fff', fontSize: '0.6rem', fontWeight: 700 }}>
                            {r.reviewedByName?.charAt(0)?.toUpperCase() ?? '?'}
                          </Typography>
                        </Box>
                        <Typography variant='body2' sx={{ fontSize: '0.82rem' }}>
                          {r.reviewedByName}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell sx={{ py: 2 }}>
                      <Chip
                        label={t?.enums?.effectiveness?.[String(r.effectivenessResult)] ?? r.effectivenessResultName}
                        size='small'
                        color={
                          r.effectivenessResult === 0 ? 'success' : r.effectivenessResult === 1 ? 'warning' : 'error'
                        }
                        sx={{ fontWeight: 600, fontSize: '0.75rem' }}
                      />
                    </TableCell>
                    <TableCell sx={{ py: 2, maxWidth: 180 }}>
                      <Typography variant='body2' sx={{ fontSize: '0.82rem' }}>
                        {r.effectivenessNotes
                          ? r.effectivenessNotes.length > 60
                            ? `${r.effectivenessNotes.substring(0, 60)}...`
                            : r.effectivenessNotes
                          : '—'}
                      </Typography>
                    </TableCell>
                    <TableCell sx={{ py: 2 }}>
                      <Chip
                        label={r.requiresUpdate ? t?.common?.yes : t?.common?.no}
                        size='small'
                        color={r.requiresUpdate ? 'warning' : 'default'}
                        sx={{ fontWeight: 600, fontSize: '0.75rem' }}
                      />
                    </TableCell>
                    <TableCell sx={{ py: 2 }}>
                      {r.nextReviewDate ? (
                        <Typography variant='body2' sx={{ fontSize: '0.82rem' }}>
                          {new Date(r.nextReviewDate).toLocaleDateString()}
                        </Typography>
                      ) : (
                        <Typography variant='body2' color='text.disabled'>
                          —
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell sx={{ py: 2 }}>
                      {(() => {
                        // Use parent risk status fields included in the review response.
                        // Falls back to '—' if the backend does not yet include them.
                        if (r.riskStatus === undefined) {
                          return <Chip label='—' size='small' sx={{ fontWeight: 600, fontSize: '0.75rem' }} />
                        }

                        const colorMap: Record<number, 'default' | 'success' | 'warning' | 'error'> = {
                          0: 'success', // Open
                          1: 'warning', // InProgress
                          2: 'warning', // Monitored
                          3: 'default' // Closed
                        }

                        
return (
                          <Chip
                            label={`${r.riskStatusColor ?? ''} ${t?.enums?.riskStatus?.[String(r.riskStatus)] ?? r.riskStatusName ?? ''}`.trim()}
                            size='small'
                            color={colorMap[r.riskStatus] ?? 'default'}
                            sx={{ fontWeight: 600, fontSize: '0.75rem' }}
                          />
                        )
                      })()}
                    </TableCell>
                    <TableCell sx={{ py: 2 }} align='center'>
                      {(() => {
                        // A risk is closed when its status is Closed (3).
                        // Uses riskStatus from the review response — no extra API call needed.
                        const riskIsClosed = r.riskStatus === RiskStatus.Closed

                        if (riskIsClosed) {
                          return (
                            <Tooltip title={t?.review?.lockedTooltip}>
                              <Box
                                sx={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: 0.75,
                                  px: 1.5,
                                  py: 0.75,
                                  borderRadius: 1,
                                  bgcolor: 'action.disabledBackground',
                                  border: '1px solid',
                                  borderColor: 'divider',
                                  cursor: 'not-allowed'
                                }}
                              >
                                <i
                                  className='ri-lock-2-line'
                                  style={{ fontSize: 13, color: 'var(--mui-palette-text-disabled)' }}
                                />
                                <Typography variant='caption' sx={{ color: 'text.disabled', fontWeight: 600 }}>
                                  {t?.common?.locked}
                                </Typography>
                              </Box>
                            </Tooltip>
                          )
                        }

                        return (
                          <PermissionGate permission={PERMISSIONS.RISK_REVIEWS.DELETE}>
                            <Tooltip title={t?.review?.deleteTooltip}>
                              <IconButton
                                size='small'
                                onClick={() => handleDelete(r)}
                                sx={{
                                  color: 'text.secondary',
                                  border: '1px solid',
                                  borderColor: 'divider',
                                  p: 1.25,
                                  '&:hover': { color: 'error.main', borderColor: 'error.main', bgcolor: 'error.lighter' }
                                }}
                              >
                                <i className='ri-delete-bin-line' style={{ fontSize: 14 }} />
                              </IconButton>
                            </Tooltip>
                          </PermissionGate>
                        )
                      })()}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
          <TablePagination
            component='div'
            count={totalCount}
            page={page}
            onPageChange={(_, p) => setPage(p)}
            rowsPerPage={pageSize}
            onRowsPerPageChange={e => {
              setPageSize(parseInt(e.target.value))
              setPage(0)
            }}
            rowsPerPageOptions={[5, 10, 25, 50]}
            labelRowsPerPage={dictionary['shared']?.Rows_Per_Page}
            labelDisplayedRows={({ from, to, count }) => `${from}-${to} ${dictionary['shared']?.of} ${count}`}
          />
        </>
      )}

      <Snackbar open={snackbar.open} autoHideDuration={4000} onClose={() => setSnackbar(s => ({ ...s, open: false }))}>
        <Alert severity={snackbar.severity} onClose={() => setSnackbar(s => ({ ...s, open: false }))}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  )
}

export default RiskReviewMonitoringView
