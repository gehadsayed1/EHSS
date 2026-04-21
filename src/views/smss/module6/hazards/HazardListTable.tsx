'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter, useParams, useSearchParams } from 'next/navigation'
import {
  Box,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Tooltip,
  Button,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  TablePagination,
  CircularProgress,
  Alert,
  Snackbar,
  Card,
  CardContent,
  InputAdornment,
  Chip,
  Divider,
  Autocomplete,
  ClickAwayListener
} from '@mui/material'
import { getHazardsPaged } from '@/services/hazardService'
import type { HazardListItem, HazardPagedResponse } from '@/services/hazardService'
import type { RiskListItemDTO } from '@/services/riskService'
import type { Site } from '@/services/sitesService'
import { getRiskLookup, getRiskLookupMap } from '@/services/riskLookupCache'
import { deleteHazardAction, linkHazardToRiskAction } from '@/server/actions/hazardActions'
import { useRiskTranslations } from '@/hooks/useRiskTranslations'
import { useDictionary } from '@/contexts/DictionaryContext'
import HazardModal from './HazardModal'
import JSADeleteConfirmDialog from '@/views/smss/module6/jsa/components/JSADeleteConfirmDialog'
import { toUiPage, toUrlPage, parsePage, parsePageSize, DEFAULT_PAGE_SIZE } from '@/lib/pagination'

// ─── Helpers ──────────────────────────────────────────────────────────────────

const getStatusColor = (status?: number): 'default' | 'success' | 'warning' | 'error' => {
  if (status === 0) return 'success'
  if (status === 1) return 'warning'
  if (status === 2) return 'warning'
  if (status === 3) return 'error'
  return 'default'
}

// ─── LinkedRiskCell ───────────────────────────────────────────────────────────

type LinkedRiskCellProps = {
  item: HazardListItem
  lr: Record<string, string>
  onLinked: (hazardId: string, risk: RiskListItemDTO) => void
  onError: (msg: string) => void
}

const LinkedRiskCell = ({ item, lr, onLinked, onError }: LinkedRiskCellProps) => {
  const [open, setOpen] = useState(false)
  const [risks, setRisks] = useState<RiskListItemDTO[]>([])
  const [risksLoading, setRisksLoading] = useState(false)
  const [linking, setLinking] = useState(false)
  const loaded = useRef(false)

  const loadRisks = async () => {
    if (loaded.current) return
    setRisksLoading(true)
    try {
      const items = await getRiskLookup()
      setRisks(items)
      loaded.current = true
    } catch {
      /* silent */
    } finally {
      setRisksLoading(false)
    }
  }

  const handleOpen = (e: React.MouseEvent) => {
    e.stopPropagation()
    setOpen(true)
    loadRisks()
  }

  const handleSelect = async (risk: RiskListItemDTO | null) => {
    if (!risk) return
    setLinking(true)
    try {
      const result = await linkHazardToRiskAction(item.id, risk.id)
      if (!result.success) throw new Error(result.error)
      onLinked(item.id, risk)
      setOpen(false)
    } catch {
      onError(lr.linkFailed ?? 'Failed to link risk.')
    } finally {
      setLinking(false)
    }
  }

  // Already linked — show risk info
  if (item.riskRegisterId) {
    return (
      <Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, flexWrap: 'wrap' }}>
          {item.riskNumber && (
            <Chip
              label={item.riskNumber}
              size='small'
              color='info'
              variant='outlined'
              sx={{ fontFamily: 'monospace', fontSize: '0.68rem', height: 20 }}
            />
          )}
          {item.riskTitle && (
            <Typography variant='body2' fontWeight={600} noWrap>
              {item.riskTitle}
            </Typography>
          )}
          {!item.riskTitle && !item.riskNumber && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <i className='ri-links-line' style={{ fontSize: 12, color: 'var(--mui-palette-info-main)' }} />
              <Typography variant='caption' color='info.main' fontWeight={600}>
                {lr.notLinked ? '' : 'Risk Linked'}
              </Typography>
            </Box>
          )}
        </Box>
        {item.riskTitleAr && (
          <Typography variant='caption' color='text.secondary' dir='rtl' display='block' noWrap sx={{ mt: 0.25 }}>
            {item.riskTitleAr}
          </Typography>
        )}
      </Box>
    )
  }

  // Not linked — show inline link UI
  return (
    <ClickAwayListener onClickAway={() => setOpen(false)}>
      <Box onClick={e => e.stopPropagation()}>
        {!open ? (
          <Tooltip title={lr.linkButton ?? 'Link to Risk'} arrow>
            <Box
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 0.75,
                px: 1.25,
                py: 0.5,
                borderRadius: 1.5,
                border: '1px dashed',
                borderColor: 'warning.main',
                color: 'warning.dark',
                cursor: 'pointer',
                bgcolor: 'warning.lighter',
                transition: 'all 0.15s',
                '&:hover': { bgcolor: 'warning.light', borderStyle: 'solid' }
              }}
              onClick={handleOpen}
            >
              <i className='ri-link-m' style={{ fontSize: 14 }} />
              <Typography variant='caption' fontWeight={600} sx={{ whiteSpace: 'nowrap' }}>
                {lr.linkButton ?? 'Link to Risk'}
              </Typography>
            </Box>
          </Tooltip>
        ) : (
          <Box sx={{ minWidth: 240 }}>
            <Autocomplete
              size='small'
              options={risks}
              loading={risksLoading || linking}
              getOptionLabel={r => `${r.riskNumber} — ${r.title}`}
              isOptionEqualToValue={(o, v) => o.id === v.id}
              onChange={(_, v) => handleSelect(v)}
              autoFocus
              openOnFocus
              renderOption={(props, r) => {
                const { key, ...rest } = props
                return (
                  <Box key={key} component='li' {...rest}>
                    <Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Chip
                          label={r.riskNumber}
                          size='small'
                          variant='outlined'
                          sx={{ fontFamily: 'monospace', fontSize: '0.65rem', height: 18 }}
                        />
                        <Typography variant='body2' fontWeight={500} noWrap>
                          {r.title}
                        </Typography>
                      </Box>
                      {r.titleAr && (
                        <Typography variant='caption' color='text.secondary' dir='rtl' display='block' noWrap>
                          {r.titleAr}
                        </Typography>
                      )}
                    </Box>
                  </Box>
                )
              }}
              renderInput={p => (
                <TextField
                  {...p}
                  autoFocus
                  placeholder={lr.searchPlaceholder ?? 'Search risk…'}
                  InputProps={{
                    ...p.InputProps,
                    endAdornment: (
                      <>
                        {(risksLoading || linking) && <CircularProgress size={14} />}
                        {p.InputProps.endAdornment}
                      </>
                    )
                  }}
                />
              )}
            />
            <Button
              size='small'
              variant='text'
              onClick={() => setOpen(false)}
              sx={{ mt: 0.5, fontSize: '0.72rem', py: 0.25 }}
            >
              {lr.cancel ?? 'Cancel'}
            </Button>
          </Box>
        )}
      </Box>
    </ClickAwayListener>
  )
}

// ─── Empty state ──────────────────────────────────────────────────────────────

const EmptyState = ({
  hasFilters,
  onCreateClick,
  t
}: {
  hasFilters: boolean
  onCreateClick: () => void
  t: ReturnType<typeof useRiskTranslations>
}) => (
  <Card
    elevation={0}
    sx={{ border: '2px dashed', borderColor: 'divider', borderRadius: 2, textAlign: 'center', py: 8, px: 3 }}
  >
    <Box
      sx={{
        width: 64,
        height: 64,
        borderRadius: '50%',
        bgcolor: 'action.hover',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        mb: 2
      }}
    >
      <i className='ri-alert-line' style={{ fontSize: 32, opacity: 0.4 }} />
    </Box>
    <Typography variant='h6' fontWeight={600} color='text.secondary' sx={{ mb: 1 }}>
      {hasFilters ? t?.common?.noResults : t?.hazard?.empty?.title}
    </Typography>
    <Typography variant='body2' color='text.disabled' sx={{ mb: 3, maxWidth: 340, mx: 'auto' }}>
      {hasFilters ? t?.common?.noResultsHint : t?.hazard?.empty?.message}
    </Typography>
    {!hasFilters && (
      <Button variant='contained' startIcon={<i className='ri-add-line' />} onClick={onCreateClick}>
        {t?.hazard?.identifyHazard}
      </Button>
    )}
  </Card>
)

const LoadingState = () => (
  <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 10 }}>
    <CircularProgress size={36} />
  </Box>
)

type HazardListTableProps = {
  initialData?: HazardPagedResponse
  sites?: Site[]
}

const HazardListTable = ({ initialData, sites = [] }: HazardListTableProps) => {
  const router = useRouter()
  const { lang: locale } = useParams()
  const searchParams = useSearchParams()
  const t = useRiskTranslations()
  const h = t?.hazard
  const lr = h?.linkRisk ?? {}
  const dictionary = useDictionary()

  const hasHydratedRef = useRef(!!initialData)

  const [items, setItems] = useState<HazardListItem[]>(initialData?.items ?? [])
  const [totalCount, setTotalCount] = useState(initialData?.totalCount ?? 0)
  const [page, setPage] = useState(() => toUiPage(parsePage(Object.fromEntries(searchParams))))
  const [pageSize, setPageSize] = useState(() => parsePageSize(Object.fromEntries(searchParams)))
  const [loading, setLoading] = useState(!initialData)
  const [search, setSearch] = useState(() => searchParams.get('search') || '')
  const [statusFilter, setStatusFilter] = useState<number | ''>(() => {
    const s = searchParams.get('status')
    return s !== null && s !== '' ? Number(s) : ''
  })
  const [sourceFilter, setSourceFilter] = useState(() => searchParams.get('source') || '')
  const [modalOpen, setModalOpen] = useState(false)
  const [editTarget, setEditTarget] = useState<HazardListItem | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<HazardListItem | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success'
  })

  const fetchData = async () => {
    setLoading(true)
    try {
      const res = await getHazardsPaged({
        Page: toUrlPage(page),
        PageSize: pageSize,
        SearchTerm: search || undefined,
        status: statusFilter !== '' ? statusFilter : undefined,
        source: sourceFilter || undefined
      })

      let hazards = res.items ?? []

      // Enrich with linked risk names using the shared lookup cache.
      // One cache fetch shared across all concurrent callers — no duplicate getRisks() calls.
      // TODO (Backend DTO gap): remove once riskTitle/riskNumber are in the hazard list response.
      const riskIds = [...new Set(hazards.map(h => h.riskRegisterId).filter(Boolean))] as string[]
      if (riskIds.length > 0) {
        try {
          const riskMap = await getRiskLookupMap()
          hazards = hazards.map(h => {
            if (!h.riskRegisterId) return h
            const risk = riskMap.get(h.riskRegisterId)
            return risk ? { ...h, riskTitle: risk.title, riskTitleAr: risk.titleAr, riskNumber: risk.riskNumber } : h
          })
        } catch {
          /* silent — risk names are supplementary */
        }
      }

      setItems(hazards)
      setTotalCount(res.totalCount ?? 0)
    } catch {
      setSnackbar({ open: true, message: h?.snackbar?.loadFailed ?? '...', severity: 'error' })
    } finally {
      setLoading(false)
    }
  }

  // Standard hydration guard — matches the pattern used in all other list tables.
  // hasHydratedRef skips the first effect run when server data was provided,
  // then clears so all subsequent dependency changes trigger a real fetch.
  useEffect(() => {
    if (hasHydratedRef.current) {
      hasHydratedRef.current = false
      return
    }
    fetchData()
  }, [page, pageSize, search, statusFilter, sourceFilter])

  // URL sync (state → URL only, never URL → state)
  useEffect(() => {
    if (hasHydratedRef.current) return
    const urlParams = new URLSearchParams()
    if (search) urlParams.set('search', search)
    if (statusFilter !== '') urlParams.set('status', String(statusFilter))
    if (sourceFilter) urlParams.set('source', sourceFilter)
    if (page > 0) urlParams.set('page', String(toUrlPage(page)))
    if (pageSize !== DEFAULT_PAGE_SIZE) urlParams.set('pageSize', String(pageSize))
    router.replace(`?${urlParams.toString()}`, { scroll: false })
  }, [search, statusFilter, sourceFilter, page, pageSize])

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      const result = await deleteHazardAction(deleteTarget.id)
      if (!result.success) throw new Error(result.error)
      setSnackbar({ open: true, message: h?.snackbar?.deleted ?? '...', severity: 'success' })
      setDeleteTarget(null)
      fetchData()
    } catch {
      setSnackbar({ open: true, message: h?.snackbar?.deleteFailed ?? '...', severity: 'error' })
    } finally {
      setDeleting(false)
    }
  }

  const hasFilters = statusFilter !== '' || !!sourceFilter || !!search
  const navigateTo = (id: string) => router.push(`/${locale}/risk-management/hazard-identification/${id}/overview`)

  // Optimistically update a row after inline risk linking
  const handleRiskLinked = (hazardId: string, risk: RiskListItemDTO) => {
    setItems(prev =>
      prev.map(item =>
        item.id === hazardId
          ? {
              ...item,
              riskRegisterId: risk.id,
              riskTitle: risk.title,
              riskTitleAr: risk.titleAr,
              riskNumber: risk.riskNumber
            }
          : item
      )
    )
    setSnackbar({ open: true, message: lr.linkSuccess ?? 'Risk linked successfully.', severity: 'success' })
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      {/* ── Page Header ── */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant='h5' fontWeight={700}>
            {h?.title}
          </Typography>
          <Typography variant='body2' color='text.secondary' sx={{ mt: 0.25 }}>
            {h?.subtitle}
          </Typography>
        </Box>
        <Button
          variant='contained'
          startIcon={<i className='ri-add-line' />}
          onClick={() => {
            setEditTarget(null)
            setModalOpen(true)
          }}
          sx={{ textTransform: 'none', fontWeight: 600 }}
        >
          {h?.identifyHazard}
        </Button>
      </Box>

      {/* ── Filter Card ── */}
      <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider' }}>
        <CardContent sx={{ display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap', py: '14px !important' }}>
          <TextField
            size='small'
            placeholder={h?.searchPlaceholder}
            value={search}
            onChange={e => {
              setSearch(e.target.value)
              setPage(0)
            }}
            InputProps={{
              startAdornment: (
                <InputAdornment position='start'>
                  <i className='ri-search-line' style={{ fontSize: 16, opacity: 0.5 }} />
                </InputAdornment>
              )
            }}
            sx={{ flex: 1, minWidth: 220 }}
          />

          <FormControl size='small' sx={{ minWidth: 155 }}>
            <InputLabel>{t?.table?.columns?.status}</InputLabel>
            <Select
              label={t?.table?.columns?.status}
              value={statusFilter}
              onChange={e => {
                const v = e.target.value as unknown as string
                setStatusFilter(v === '' ? '' : Number(v))
                setPage(0)
              }}
            >
              <MenuItem value=''>{h?.statusFilter?.all}</MenuItem>
              <MenuItem value={0}>{h?.statusFilter?.open}</MenuItem>
              <MenuItem value={1}>{h?.statusFilter?.inProgress}</MenuItem>
              <MenuItem value={2}>{h?.statusFilter?.monitored}</MenuItem>
              <MenuItem value={3}>{h?.statusFilter?.closed}</MenuItem>
            </Select>
          </FormControl>

          <FormControl size='small' sx={{ minWidth: 145 }}>
            <InputLabel>{h?.columns?.source}</InputLabel>
            <Select
              label={h?.columns?.source}
              value={sourceFilter}
              onChange={e => {
                setSourceFilter(e.target.value)
                setPage(0)
              }}
            >
              <MenuItem value=''>{h?.sourceFilter?.all}</MenuItem>
              <MenuItem value='Incident'>{h?.sourceFilter?.incident}</MenuItem>
              <MenuItem value='Observation'>{h?.sourceFilter?.observation}</MenuItem>
              <MenuItem value='Inspection'>{h?.sourceFilter?.inspection}</MenuItem>
            </Select>
          </FormControl>

          <Tooltip title={t?.common?.refresh}>
            <IconButton onClick={fetchData} size='small' sx={{ color: 'text.secondary' }}>
              <i className='ri-refresh-line' />
            </IconButton>
          </Tooltip>

          {!loading && (
            <>
              <Divider orientation='vertical' flexItem sx={{ display: { xs: 'none', sm: 'block' } }} />
              <Typography variant='caption' color='text.disabled' sx={{ whiteSpace: 'nowrap' }}>
                {totalCount} {totalCount !== 1 ? t?.common?.resultsPlural : t?.common?.results}
              </Typography>
            </>
          )}
        </CardContent>
      </Card>

      {/* ── Table / Empty / Loading ── */}
      {loading ? (
        <LoadingState />
      ) : items.length === 0 ? (
        <EmptyState hasFilters={hasFilters} t={t} onCreateClick={() => setModalOpen(true)} />
      ) : (
        <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', overflow: 'hidden' }}>
          <TableContainer component={Paper} elevation={0}>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: 'customColors.tableHeaderBg' }}>
                  {[
                    h?.columns?.hazardNumber,
                    h?.columns?.hazard,
                    h?.columns?.taskScope,
                    h?.columns?.consequence,
                    h?.columns?.source,
                    h?.columns?.linkedRisk,
                    h?.columns?.status,
                    h?.columns?.reported
                  ].map(col => (
                    <TableCell
                      key={col}
                      sx={{
                        fontWeight: 600,
                        fontSize: '0.8rem',
                        textTransform: 'uppercase',
                        letterSpacing: 0.5,
                        py: 1.75
                      }}
                    >
                      {col}
                    </TableCell>
                  ))}
                  <TableCell
                    align='center'
                    sx={{
                      fontWeight: 600,
                      fontSize: '0.8rem',
                      textTransform: 'uppercase',
                      letterSpacing: 0.5,
                      py: 1.75,
                      width: 100
                    }}
                  >
                    {h?.columns?.actions}
                  </TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {items.map(item => (
                  <TableRow
                    key={item.id}
                    hover
                    onClick={() => navigateTo(item.id)}
                    sx={{ cursor: 'pointer', '&:last-child td': { border: 0 }, transition: 'background-color 0.15s' }}
                  >
                    {/* Hazard number */}
                    <TableCell sx={{ py: 2, minWidth: 110 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                        <i
                          className='ri-alert-line'
                          style={{ fontSize: 14, color: 'var(--mui-palette-warning-main)', opacity: 0.8 }}
                        />
                        <Typography
                          variant='caption'
                          color='warning.dark'
                          fontWeight={700}
                          sx={{ fontFamily: 'monospace' }}
                        >
                          {item.hazardNumber ?? '—'}
                        </Typography>
                      </Box>
                    </TableCell>

                    {/* Hazard type + description */}
                    <TableCell sx={{ py: 2, maxWidth: 240 }}>
                      <Typography variant='body2' fontWeight={600} noWrap>
                        {item.hazardType}
                      </Typography>
                      {item.hazardTypeAr && (
                        <Typography variant='caption' color='text.secondary' dir='rtl' display='block' noWrap>
                          {item.hazardTypeAr}
                        </Typography>
                      )}
                      {item.description && (
                        <Typography variant='caption' color='text.disabled' noWrap display='block' sx={{ mt: 0.25 }}>
                          {item.description}
                        </Typography>
                      )}
                    </TableCell>

                    {/* Task / Scope */}
                    <TableCell sx={{ py: 2, minWidth: 180 }}>
                      {item.taskOrProcess ? (
                        <>
                          <Typography variant='body2' color='text.secondary' noWrap>
                            {item.taskOrProcess}
                          </Typography>
                          {item.taskOrProcessAr && (
                            <Typography variant='caption' color='text.secondary' dir='rtl' display='block' noWrap>
                              {item.taskOrProcessAr}
                            </Typography>
                          )}
                        </>
                      ) : (
                        <Typography variant='body2' color='text.disabled'>
                          —
                        </Typography>
                      )}
                      {item.locationName && (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mt: 0.5 }}>
                          <i className='ri-map-pin-line' style={{ fontSize: 13, opacity: 0.5 }} />
                          <Typography variant='caption' color='text.disabled' noWrap>
                            {item.locationName}
                          </Typography>
                        </Box>
                      )}
                    </TableCell>

                    {/* Potential Consequence */}
                    <TableCell sx={{ py: 2, maxWidth: 200 }}>
                      {item.potentialConsequence ? (
                        <Typography variant='body2' color='text.secondary' noWrap>
                          {item.potentialConsequence}
                        </Typography>
                      ) : (
                        <Typography variant='body2' color='text.disabled'>
                          —
                        </Typography>
                      )}
                    </TableCell>

                    {/* Source */}
                    <TableCell sx={{ py: 2 }}>
                      {item.source ? (
                        <Chip
                          label={item.source}
                          size='small'
                          variant='outlined'
                          sx={{ fontWeight: 600, fontSize: '0.72rem' }}
                        />
                      ) : (
                        <Typography variant='body2' color='text.disabled'>
                          —
                        </Typography>
                      )}
                    </TableCell>

                    {/* Linked Risk */}
                    <TableCell sx={{ py: 2, minWidth: 200 }} onClick={e => e.stopPropagation()}>
                      <LinkedRiskCell
                        item={item}
                        lr={lr}
                        onLinked={handleRiskLinked}
                        onError={msg => setSnackbar({ open: true, message: msg, severity: 'error' })}
                      />
                    </TableCell>

                    {/* Status */}
                    <TableCell sx={{ py: 2 }}>
                      <Chip
                        label={item.statusName ?? t?.enums?.hazardStatus?.[String(item.status)] ?? ''}
                        color={getStatusColor(item.status)}
                        variant='tonal'
                        size='small'
                        sx={{ fontWeight: 600 }}
                      />
                    </TableCell>

                    {/* Reported */}
                    <TableCell sx={{ py: 2 }}>
                      <Typography variant='body2'>
                        {item.reportedAt ? new Date(item.reportedAt).toLocaleDateString() : '—'}
                      </Typography>
                      <Typography variant='caption' color='text.disabled' display='block'>
                        {item.reportedByName}
                      </Typography>
                    </TableCell>

                    {/* Actions */}
                    <TableCell align='center' sx={{ py: 2 }} onClick={e => e.stopPropagation()}>
                      <Box sx={{ display: 'flex', justifyContent: 'center', gap: 0.5 }}>
                        <Tooltip title={h?.tooltips?.viewDetails} arrow>
                          <IconButton size='small' onClick={() => navigateTo(item.id)} sx={{ color: 'primary.main' }}>
                            <i className='ri-eye-line' style={{ fontSize: 16 }} />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title={h?.tooltips?.edit} arrow>
                          <IconButton
                            size='small'
                            onClick={() => {
                              setEditTarget(item)
                              setModalOpen(true)
                            }}
                            sx={{ color: 'warning.main' }}
                          >
                            <i className='ri-edit-line' style={{ fontSize: 16 }} />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title={h?.tooltips?.delete} arrow>
                          <IconButton size='small' onClick={() => setDeleteTarget(item)} sx={{ color: 'error.main' }}>
                            <i className='ri-delete-bin-line' style={{ fontSize: 16 }} />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>

          <Divider />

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
            sx={{ borderTop: 0 }}
          />
        </Card>
      )}

      {/* ── Create / Edit Modal ── */}
      <HazardModal
        open={modalOpen}
        editItem={editTarget}
        sites={sites}
        onClose={() => {
          setModalOpen(false)
          setEditTarget(null)
        }}
        onSuccess={saved => {
          setModalOpen(false)
          setEditTarget(null)
          setSnackbar({
            open: true,
            message: editTarget ? (h?.snackbar?.updated ?? '...') : (h?.snackbar?.created ?? '...'),
            severity: 'success'
          })
          setItems(prev => {
            const exists = prev.find(i => i.id === saved.id)
            return exists ? prev.map(i => (i.id === saved.id ? saved : i)) : [saved, ...prev]
          })
          setTotalCount(c => (editTarget ? c : c + 1))
        }}
      />

      {/* ── Delete Confirm ── */}
      <JSADeleteConfirmDialog
        open={!!deleteTarget}
        jsaNumber={deleteTarget?.hazardNumber ?? deleteTarget?.hazardType}
        deleting={deleting}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteConfirm}
      />

      {/* ── Snackbar ── */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar(s => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          severity={snackbar.severity}
          variant='filled'
          onClose={() => setSnackbar(s => ({ ...s, open: false }))}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  )
}

export default HazardListTable
