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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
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

// Field styling from design system
const fieldSx = {
  '& .MuiOutlinedInput-root': {
    borderRadius: '14px',
    transition: 'box-shadow 0.2s, border-color 0.2s',
    '& fieldset': { borderColor: 'divider', borderWidth: '1.5px' },
    '&:hover fieldset': { borderColor: 'primary.light' },
    '&.Mui-focused fieldset': { borderColor: 'primary.main', borderWidth: '2px' },
    '&.Mui-focused': { boxShadow: '0 0 0 3px rgba(var(--mui-palette-primary-mainChannel) / 0.12)' }
  },
  '& .MuiInputLabel-root.Mui-focused': { color: 'primary.main' },
  '& .MuiInputLabel-root': { fontSize: '0.875rem' },
  '& .MuiOutlinedInput-input': { fontSize: '0.875rem' }
}

// ─── Constants ──────────────────────────────────────────────────────────────────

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
  console.log('LinkedRiskCell item:', item)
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
              sx={{ fontFamily: 'monospace', fontSize: '0.68rem', height: 20, borderRadius: '6px' }}
            />
          )}
          {item.riskTitle ? (
            <Typography variant='caption' fontWeight={600} noWrap sx={{ fontSize: '0.72rem' }}>
              {item.riskTitle}
            </Typography>
          ) : item.riskNumber ? (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <i className='ri-links-line' style={{ fontSize: 12, color: 'var(--mui-palette-info-main)' }} />
              <Typography variant='caption' color='info.main' fontWeight={600}>
                {lr.notLinked ? '' : 'Risk Linked'}
              </Typography>
            </Box>
          ) : (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <i className='ri-links-line' style={{ fontSize: 12, color: 'var(--mui-palette-info-main)' }} />
              <Typography variant='caption' color='info.main' fontWeight={600}>
                {lr.notLinked ? '' : 'Risk Linked'}
              </Typography>
            </Box>
          )}
        </Box>
        {(item.riskTitleAr || (item.riskNumber && !item.riskTitle)) && (
          <Typography
            variant='caption'
            color='text.secondary'
            dir='rtl'
            display='block'
            noWrap
            sx={{ mt: 0.25, fontSize: '0.68rem' }}
          >
            {item.riskTitleAr || ''}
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
                borderRadius: '6px',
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
          <Box sx={{ minWidth: 180, maxWidth: 200 }}>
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
                          sx={{ fontFamily: 'monospace', fontSize: '0.65rem', height: 18, borderRadius: '6px' }}
                        />
                        <Typography variant='caption' fontWeight={500} noWrap sx={{ fontSize: '0.72rem' }}>
                          {r.title}
                        </Typography>
                      </Box>
                      {r.titleAr && (
                        <Typography
                          variant='caption'
                          color='text.secondary'
                          dir='rtl'
                          display='block'
                          noWrap
                          sx={{ fontSize: '0.68rem' }}
                        >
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
              sx={{ mt: 0.5, fontSize: '0.72rem', py: 0.25, borderRadius: '6px' }}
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
    sx={{ border: '2px dashed', borderColor: 'divider', borderRadius: '14px', textAlign: 'center', py: 8, px: 3 }}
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
      <Button
        variant='contained'
        startIcon={<i className='ri-add-line' />}
        onClick={onCreateClick}
        sx={{ borderRadius: '6px' }}
      >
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

  // Options for Autocomplete components
  const STATUS_OPTIONS = [
    {
      value: '',
      label: h?.statusFilter?.all ?? 'All Statuses',
      description: h?.statusFilter?.allDesc ?? 'Show all hazards'
    },
    {
      value: '0',
      label: h?.statusFilter?.open ?? 'Open',
      description: h?.statusFilter?.openDesc ?? 'Open hazards requiring attention'
    },
    {
      value: '1',
      label: h?.statusFilter?.inProgress ?? 'In Progress',
      description: h?.statusFilter?.inProgressDesc ?? 'Hazards being addressed'
    },
    {
      value: '2',
      label: h?.statusFilter?.monitored ?? 'Monitored',
      description: h?.statusFilter?.monitoredDesc ?? 'Hazards under monitoring'
    },
    {
      value: '3',
      label: h?.statusFilter?.closed ?? 'Closed',
      description: h?.statusFilter?.closedDesc ?? 'Resolved hazards'
    }
  ]

  const SOURCE_OPTIONS = [
    {
      value: '',
      label: h?.sourceFilter?.all ?? 'All Sources',
      description: h?.sourceFilter?.allDesc ?? 'Show all hazard sources'
    },
    {
      value: 'Incident',
      label: h?.sourceFilter?.incident ?? 'Incident',
      description: h?.sourceFilter?.incidentDesc ?? 'Hazards from incidents'
    },
    {
      value: 'Observation',
      label: h?.sourceFilter?.observation ?? 'Observation',
      description: h?.sourceFilter?.observationDesc ?? 'Hazards from observations'
    },
    {
      value: 'Inspection',
      label: h?.sourceFilter?.inspection ?? 'Inspection',
      description: h?.sourceFilter?.inspectionDesc ?? 'Hazards from inspections'
    }
  ]

  const selectedStatus = STATUS_OPTIONS.find(o => String(o.value) === String(statusFilter)) ?? STATUS_OPTIONS[0]
  const selectedSource = SOURCE_OPTIONS.find(o => o.value === sourceFilter) ?? SOURCE_OPTIONS[0]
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

          console.log('Risk lookup map size:', riskMap.size)
          console.log('Risk IDs to lookup:', riskIds)
          hazards = hazards.map(h => {
            if (!h.riskRegisterId) return h
            const risk = riskMap.get(h.riskRegisterId)

            console.log('Hazard', h.hazardNumber, 'linked to risk', h.riskRegisterId, 'found risk:', risk)

return risk ? { ...h, riskTitle: risk.title, riskTitleAr: risk.titleAr, riskNumber: risk.riskNumber } : h
          })
        } catch (error) {
          console.error('Error fetching risk lookup map:', error)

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
          sx={{ textTransform: 'none', fontWeight: 600, borderRadius: '6px' }}
        >
          {h?.identifyHazard}
        </Button>
      </Box>

      {/* ── Filter Card ── */}
      <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '14px' }}>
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
            sx={{ flex: 1, minWidth: 220, ...fieldSx }}
          />

          <Autocomplete
            size='small'
            options={STATUS_OPTIONS}
            getOptionLabel={o => o.label}
            isOptionEqualToValue={(o, v) => o.value === v.value}
            value={selectedStatus}
            onChange={(_, v) => {
              setStatusFilter(v?.value === '' ? '' : Number(v?.value))
              setPage(0)
            }}
            renderOption={(props, o) => {
              const { key, ...r } = props


return (
                <Box key={key} component='li' {...r}>
                  <Typography variant='body1'>{o.label}</Typography>
                  {o.description && (
                    <Typography variant='caption' color='text.disabled' display='block'>
                      {o.description}
                    </Typography>
                  )}
                </Box>
              )
            }}
            renderInput={params => (
              <TextField
                {...params}
                label={t?.table?.columns?.status}
                placeholder={h?.statusFilter?.all}
                sx={fieldSx}
              />
            )}
            sx={{ minWidth: 155 }}
          />

          <Autocomplete
            size='small'
            options={SOURCE_OPTIONS}
            getOptionLabel={o => o.label}
            isOptionEqualToValue={(o, v) => o.value === v.value}
            value={selectedSource}
            onChange={(_, v) => {
              setSourceFilter(v?.value ?? '')
              setPage(0)
            }}
            renderOption={(props, o) => {
              const { key, ...r } = props


return (
                <Box key={key} component='li' {...r}>
                  <Typography variant='body1'>{o.label}</Typography>
                  {o.description && (
                    <Typography variant='caption' color='text.disabled' display='block'>
                      {o.description}
                    </Typography>
                  )}
                </Box>
              )
            }}
            renderInput={params => (
              <TextField {...params} label={h?.columns?.source} placeholder={h?.sourceFilter?.all} sx={fieldSx} />
            )}
            sx={{ minWidth: 145 }}
          />

          <Tooltip title={t?.common?.refresh}>
            <IconButton onClick={fetchData} size='small' sx={{ color: 'text.secondary', borderRadius: '6px' }}>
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
        <Card
          elevation={0}
          sx={{ border: '1px solid', borderColor: 'divider', overflow: 'hidden', borderRadius: '14px' }}
        >
          <Box sx={{ overflowX: 'auto' }}>
            <TableContainer component={Paper} elevation={0} sx={{ minWidth: 800 }}>
              <Table sx={{ tableLayout: 'fixed' }}>
                <TableHead>
                  <TableRow sx={{ bgcolor: 'customColors.tableHeaderBg' }}>
                    {[
                      h?.columns?.hazardNumber,
                      h?.columns?.hazard,
                      h?.columns?.taskScope,
                      h?.columns?.source,
                      h?.columns?.linkedRisk,
                      h?.columns?.status
                    ].map((col, index) => (
                      <TableCell
                        key={col}
                        sx={{
                          fontWeight: 600,
                          fontSize: '0.8rem',
                          textTransform: 'uppercase',
                          letterSpacing: 0.5,
                          py: 1.75,
                          ...(index === 0 && {
                            position: 'sticky',
                            left: 0,
                            zIndex: 1,
                            bgcolor: 'customColors.tableHeaderBg',
                            borderRight: '1px solid',
                            borderColor: 'divider'
                          })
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
                        width: 80,
                        position: 'sticky',
                        right: 0,
                        zIndex: 1,
                        bgcolor: 'customColors.tableHeaderBg',
                        borderLeft: '1px solid',
                        borderColor: 'divider'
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
                      <TableCell
                        sx={{
                          py: 2,
                          minWidth: 100,
                          width: 100,
                          position: 'sticky',
                          left: 0,
                          zIndex: 1,
                          bgcolor: 'background.paper',
                          borderRight: '1px solid',
                          borderColor: 'divider'
                        }}
                      >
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
                      <TableCell sx={{ py: 2, minWidth: 220, width: 220 }}>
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
                      <TableCell sx={{ py: 2, minWidth: 180, width: 180 }}>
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

                      {/* Source */}
                      <TableCell sx={{ py: 2, minWidth: 80, width: 80 }}>
                        {item.source ? (
                          <Chip
                            label={item.source}
                            size='small'
                            variant='outlined'
                            sx={{ fontWeight: 600, fontSize: '0.68rem', borderRadius: '6px' }}
                          />
                        ) : (
                          <Typography variant='body2' color='text.disabled'>
                            —
                          </Typography>
                        )}
                      </TableCell>

                      {/* Linked Risk */}
                      <TableCell sx={{ py: 2, minWidth: 180, width: 180 }} onClick={e => e.stopPropagation()}>
                        <LinkedRiskCell
                          item={item}
                          lr={lr}
                          onLinked={handleRiskLinked}
                          onError={msg => setSnackbar({ open: true, message: msg, severity: 'error' })}
                        />
                      </TableCell>

                      {/* Status */}
                      <TableCell sx={{ py: 2, minWidth: 100, width: 100 }}>
                        <Chip
                          label={item.statusName ?? t?.enums?.hazardStatus?.[String(item.status)] ?? ''}
                          color={getStatusColor(item.status)}
                          variant='tonal'
                          size='small'
                          sx={{ fontWeight: 600, borderRadius: '6px' }}
                        />
                      </TableCell>

                      {/* Actions */}
                      <TableCell
                        align='center'
                        sx={{
                          py: 2,
                          width: 80,
                          position: 'sticky',
                          right: 0,
                          zIndex: 1,
                          bgcolor: 'background.paper',
                          borderLeft: '1px solid',
                          borderColor: 'divider'
                        }}
                        onClick={e => e.stopPropagation()}
                      >
                        <Box sx={{ display: 'flex', justifyContent: 'center', gap: 0.5 }}>
                          <Tooltip title={h?.tooltips?.viewDetails} arrow>
                            <IconButton
                              size='small'
                              onClick={() => navigateTo(item.id)}
                              sx={{ color: 'primary.main', borderRadius: '6px' }}
                            >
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
                              sx={{ color: 'warning.main', borderRadius: '6px' }}
                            >
                              <i className='ri-edit-line' style={{ fontSize: 16 }} />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title={h?.tooltips?.delete} arrow>
                            <IconButton
                              size='small'
                              onClick={() => setDeleteTarget(item)}
                              sx={{ color: 'error.main', borderRadius: '6px' }}
                            >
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
          </Box>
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
