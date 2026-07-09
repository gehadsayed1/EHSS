'use client'

import { useState, useEffect, useRef, useMemo } from 'react'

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
  TablePagination,
  CircularProgress,
  Alert,
  Snackbar,
  Card,
  InputAdornment,
  Chip,
  Divider,
  Autocomplete
} from '@mui/material'

import { getSitesCached } from '@/services/sharedCacheUtils'
import { getHazardsPaged } from '@/services/hazardService'
import type { HazardListItem, HazardPagedResponse } from '@/services/hazardService'
import type { RiskListItemDTO } from '@/services/riskService'
import type { Site } from '@/services/sitesService'
import { getRiskLookup } from '@/services/riskLookupCache'
import { deleteHazardAction, linkHazardToRiskAction } from '@/server/actions/hazardActions'
import { useRiskTranslations } from '@/hooks/useRiskTranslations'
import { useDictionary } from '@/contexts/DictionaryContext'
import HazardModal from './HazardModal'
import DeleteConfirmDialog from '@/components/dialogs/DeleteConfirmDialog'
import { toUiPage, toUrlPage, parsePage, parsePageSize, DEFAULT_PAGE_SIZE } from '@/lib/pagination'
import { getLocalizedUrl } from '@/utils/i18n'
import type { Locale } from '@configs/i18n'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import ExportButton from '@/components/shared/ExportButton'
import { hazardExportColumns } from '@/utils/exportColumns'

// ─── Shared field height helper ───────────────────────────────────────────────
const INPUT_HEIGHT = 40

const makeFieldSx = (active: boolean) => ({
  '& .MuiOutlinedInput-root': {
    height: INPUT_HEIGHT,
    overflow: 'hidden',
    borderRadius: '10px',
    transition: 'box-shadow 0.2s, border-color 0.2s',
    bgcolor: active ? 'primary.lighter' : 'transparent',
    '& fieldset': { borderColor: active ? 'primary.light' : 'divider', borderWidth: active ? '2px' : '1.5px' },
    '&:hover fieldset': { borderColor: 'primary.light' },
    '&.Mui-focused fieldset': { borderColor: 'primary.main', borderWidth: '2px' },
    '&.Mui-focused': { boxShadow: '0 0 0 3px rgba(var(--mui-palette-primary-mainChannel) / 0.10)' }
  },
  '& .MuiOutlinedInput-input': { fontSize: '0.875rem', py: 0 },
  '& .MuiAutocomplete-endAdornment': { top: '50%', transform: 'translateY(-50%)' }
})

// ─── Helpers ──────────────────────────────────────────────────────────────────

const getStatusColor = (status?: number): 'default' | 'success' | 'warning' | 'error' => {
  if (status === 0) return 'success'
  if (status === 1) return 'warning'
  if (status === 2) return 'warning'
  if (status === 3) return 'error'

  return 'default'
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

const HazardListTable = ({ initialData, sites: ssrSites = [] }: HazardListTableProps) => {
  const router = useRouter()
  const { lang: locale } = useParams()
  const isAr = locale === 'ar'

  // CSR fallback — fetch sites on mount if SSR prop is empty
  const [sites, setSites] = useState<Site[]>(ssrSites)

  useEffect(() => {
    if (ssrSites.length > 0) {
      setSites(ssrSites)
      
return
    }

    getSitesCached().then(s => {
      if (s.length > 0) setSites(s)
    })
  }, [ssrSites])

  // Lookup map for locale-aware site name resolution
  const siteMap = useMemo(() => new Map(sites.map(s => [s.id, s])), [sites])

  const resolveSite = (id: string | null | undefined, fallback: string | null | undefined) => {
    if (id) {
      const s = siteMap.get(id)

      if (s) return isAr ? s.nameAr || s.name : s.name
    }

    
return fallback ?? null
  }

  const searchParams = useSearchParams()
  const t = useRiskTranslations()
  const h = t?.hazard
  const dictionary = useDictionary()

  const [isMounted, setIsMounted] = useState(false)

  useEffect(() => {
    setIsMounted(true)
  }, [])

  const hasHydratedRef = useRef(initialData !== undefined)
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
    { value: '', label: h?.sourceFilter?.all ?? 'All Locations' },
    ...sites.map(s => ({ value: s.id, label: locale === 'ar' ? s.nameAr || s.name : s.name }))
  ]

  const selectedStatus = STATUS_OPTIONS.find(o => String(o.value) === String(statusFilter)) ?? STATUS_OPTIONS[0]
  const selectedSource = SOURCE_OPTIONS.find(o => o.value === sourceFilter) ?? SOURCE_OPTIONS[0]
  const [editTarget, setEditTarget] = useState<HazardListItem | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<HazardListItem | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [linkTarget, setLinkTarget] = useState<HazardListItem | null>(null)
  const [linkRisks, setLinkRisks] = useState<RiskListItemDTO[]>([])
  const [linkRisksLoading, setLinkRisksLoading] = useState(false)
  const [linking, setLinking] = useState(false)
  const linkRisksLoaded = useRef(false)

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

      setItems(res.items ?? [])
      setTotalCount(res.totalCount ?? 0)
    } catch {
      setSnackbar({ open: true, message: h?.snackbar?.loadFailed ?? '...', severity: 'error' })
    } finally {
      setLoading(false)
    }
  }

  // Standard hydration guard — skips first fetch when SSR data is provided.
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

  const openLinkDialog = async (item: HazardListItem) => {
    setLinkTarget(item)
    if (linkRisksLoaded.current) return
    setLinkRisksLoading(true)

    try {
      const risks = await getRiskLookup()

      setLinkRisks(risks)
      linkRisksLoaded.current = true
    } catch {
      /* silent */
    } finally {
      setLinkRisksLoading(false)
    }
  }

  const handleLinkRisk = async (risk: RiskListItemDTO) => {
    if (!linkTarget) return
    setLinking(true)

    try {
      const result = await linkHazardToRiskAction(linkTarget.id, risk.id)

      if (!result.success) throw new Error(result.error)
      setItems(prev => prev.map(i => (i.id === linkTarget.id ? { ...i, riskRegisterId: risk.id } : i)))
      setSnackbar({ open: true, message: h?.linkRisk?.linkSuccess ?? 'Risk linked successfully.', severity: 'success' })
      setLinkTarget(null)
    } catch {
      setSnackbar({ open: true, message: h?.linkRisk?.linkFailed ?? 'Failed to link risk.', severity: 'error' })
    } finally {
      setLinking(false)
    }
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      {/* ── Page Header ── */}
      <Box
        sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}
      >
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, mb: 0.5 }}>
            <Box
              sx={{
                width: 36,
                height: 36,
                borderRadius: '10px',
                bgcolor: 'warning.lighter',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}
            >
              <i className='ri-alert-line' style={{ fontSize: 18, color: 'var(--mui-palette-warning-main)' }} />
            </Box>
            <Typography variant='h5' fontWeight={700}>
              {h?.title}
            </Typography>
          </Box>
          <Typography variant='body2' color='text.secondary' sx={{ ml: 6.25 }}>
            {h?.subtitle}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
          <ExportButton
            fetcher={() => getHazardsPaged({ Page: 1, PageSize: 10000 }).then(r => r.items || [])}
            columns={hazardExportColumns}
            filename='hazards'
            sheetName='Hazards'
            title='Hazard Identification Report'
            rtl={locale === 'ar'}
            permission={PERMISSIONS.EXPORT.ANY}
          />
          <PermissionGate permission={PERMISSIONS.HAZARDS.CREATE}>
            <Button
              variant='contained'
              startIcon={<i className='ri-add-line' />}
              onClick={() => {
                setEditTarget(null)
                setModalOpen(true)
              }}
              sx={{ textTransform: 'none', fontWeight: 600, borderRadius: '10px', height: 40, px: 2.5 }}
            >
              {h?.identifyHazard}
            </Button>
          </PermissionGate>
        </Box>
      </Box>

      {/* ── Filter Panel ── */}
      <Box
        sx={{
          border: '1px solid',
          borderColor: 'divider',
          borderRadius: '14px',
          bgcolor: 'background.paper',
          overflow: 'hidden'
        }}
      >
        {/* Filter header */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            px: 2.5,
            py: 1.25,
            borderBottom: '1px solid',
            borderColor: 'divider',
            bgcolor: 'action.hover'
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <i className='ri-filter-3-line' style={{ fontSize: 15, opacity: 0.6 }} />
            <Typography
              variant='caption'
              fontWeight={700}
              color='text.secondary'
              sx={{ textTransform: 'uppercase', letterSpacing: 0.6 }}
            >
              {t?.table?.filter?.label ?? 'Filters'}
            </Typography>
            {isMounted && (!!search || statusFilter !== '' || !!sourceFilter) && (
              <Chip
                label={(!!search ? 1 : 0) + (statusFilter !== '' ? 1 : 0) + (!!sourceFilter ? 1 : 0)}
                size='small'
                color='primary'
                sx={{ height: 18, fontSize: '0.7rem', fontWeight: 700, '& .MuiChip-label': { px: 0.75 } }}
              />
            )}
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {!loading && (
              <Typography variant='caption' color='text.disabled' sx={{ whiteSpace: 'nowrap' }}>
                {totalCount}{' '}
                {totalCount !== 1 ? (t?.common?.resultsPlural ?? 'results') : (t?.common?.results ?? 'result')}
              </Typography>
            )}
            {isMounted && (!!search || statusFilter !== '' || !!sourceFilter) && (
              <Button
                size='small'
                variant='text'
                onClick={() => {
                  setSearch('')
                  setStatusFilter('')
                  setSourceFilter('')
                  setPage(0)
                }}
                sx={{
                  fontSize: '0.75rem',
                  color: 'error.main',
                  py: 0.25,
                  px: 1,
                  minWidth: 0,
                  borderRadius: '6px',
                  '&:hover': { bgcolor: 'error.lighter' }
                }}
              >
                {t?.table?.filter?.clearAll ?? 'Clear all'}
              </Button>
            )}
            <Tooltip title={t?.common?.refresh ?? 'Refresh'}>
              <IconButton
                onClick={fetchData}
                size='small'
                sx={{
                  color: 'text.secondary',
                  borderRadius: '8px',
                  width: 28,
                  height: 28,
                  '&:hover': { bgcolor: 'action.selected', color: 'primary.main' }
                }}
              >
                <i className='ri-refresh-line' style={{ fontSize: 15 }} />
              </IconButton>
            </Tooltip>
          </Box>
        </Box>

        {/* Filter fields */}
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-end', flexWrap: 'wrap', px: 2.5, py: 2 }}>
          {/* Search */}
          <Box sx={{ flex: 1, minWidth: 220 }}>
            <Typography
              variant='caption'
              fontWeight={600}
              color='text.secondary'
              sx={{ display: 'block', mb: 0.75, fontSize: '0.78rem' }}
            >
              {t?.table?.filter?.searchLabel ?? 'Search'}
            </Typography>
            <TextField
              size='small'
              fullWidth
              placeholder={h?.searchPlaceholder ?? 'Search hazards…'}
              value={search}
              onChange={e => {
                setSearch(e.target.value)
                setPage(0)
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position='start'>
                    <i className='ri-search-line' style={{ fontSize: 15, opacity: 0.45 }} />
                  </InputAdornment>
                ),
                endAdornment: search ? (
                  <InputAdornment position='end'>
                    <IconButton
                      size='small'
                      onClick={() => {
                        setSearch('')
                        setPage(0)
                      }}
                      edge='end'
                      sx={{ p: 0.25 }}
                    >
                      <i className='ri-close-line' style={{ fontSize: 14 }} />
                    </IconButton>
                  </InputAdornment>
                ) : undefined
              }}
              sx={makeFieldSx(!!search)}
            />
          </Box>

          {/* Status */}
          <Box sx={{ minWidth: 160 }}>
            <Typography
              variant='caption'
              fontWeight={600}
              color='text.secondary'
              sx={{ display: 'block', mb: 0.75, fontSize: '0.78rem' }}
            >
              {t?.table?.columns?.status ?? 'Status'}
            </Typography>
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
              disableClearable
              renderOption={(props, o) => {
                const { key, ...r } = props

                
return (
                  <Box
                    key={key}
                    component='li'
                    {...r}
                    sx={{ flexDirection: 'column', alignItems: 'flex-start !important', py: '6px !important' }}
                  >
                    <Typography variant='body2' fontWeight={500}>
                      {o.label}
                    </Typography>
                  </Box>
                )
              }}
              renderInput={params => (
                <TextField
                  {...params}
                  placeholder={h?.statusFilter?.all ?? 'All Statuses'}
                  sx={makeFieldSx(statusFilter !== '')}
                />
              )}
            />
          </Box>

          {/* Source / Location */}
          <Box sx={{ minWidth: 155 }}>
            <Typography
              variant='caption'
              fontWeight={600}
              color='text.secondary'
              sx={{ display: 'block', mb: 0.75, fontSize: '0.78rem' }}
            >
              {h?.columns?.location ?? 'Location'}
            </Typography>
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
              disableClearable
              renderOption={(props, o) => {
                const { key, ...r } = props

                
return (
                  <Box
                    key={key}
                    component='li'
                    {...r}
                    sx={{ flexDirection: 'column', alignItems: 'flex-start !important', py: '6px !important' }}
                  >
                    <Typography variant='body2' fontWeight={500}>
                      {o.label}
                    </Typography>
                  </Box>
                )
              }}
              renderInput={params => (
                <TextField
                  {...params}
                  placeholder={h?.sourceFilter?.all ?? 'All Sources'}
                  sx={makeFieldSx(!!sourceFilter)}
                />
              )}
            />
          </Box>
        </Box>

        {/* Active filter chips */}
        {isMounted && (!!search || statusFilter !== '' || !!sourceFilter) && (
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', px: 2.5, pb: 1.5, pt: 0 }}>
            {search && (
              <Chip
                size='small'
                label={`${t?.table?.filter?.searchLabel ?? 'Search'}: "${search}"`}
                onDelete={() => {
                  setSearch('')
                  setPage(0)
                }}
                color='primary'
                variant='outlined'
                sx={{ height: 24, fontSize: '0.75rem', borderRadius: '6px' }}
              />
            )}
            {statusFilter !== '' && (
              <Chip
                size='small'
                label={`${t?.table?.columns?.status ?? 'Status'}: ${STATUS_OPTIONS.find(o => String(o.value) === String(statusFilter))?.label}`}
                onDelete={() => {
                  setStatusFilter('')
                  setPage(0)
                }}
                color='primary'
                variant='outlined'
                sx={{ height: 24, fontSize: '0.75rem', borderRadius: '6px' }}
              />
            )}
            {sourceFilter && (
              <Chip
                size='small'
                label={`${h?.columns?.source ?? 'Source'}: ${SOURCE_OPTIONS.find(o => o.value === sourceFilter)?.label}`}
                onDelete={() => {
                  setSourceFilter('')
                  setPage(0)
                }}
                color='primary'
                variant='outlined'
                sx={{ height: 24, fontSize: '0.75rem', borderRadius: '6px' }}
              />
            )}
          </Box>
        )}
      </Box>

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
          <TableContainer
            component={Paper}
            elevation={0}
            sx={{
              overflowX: 'auto',
              '&::-webkit-scrollbar': { height: 6 },
              '&::-webkit-scrollbar-track': { bgcolor: 'transparent' },
              '&::-webkit-scrollbar-thumb': {
                bgcolor: 'divider',
                borderRadius: 3,
                transition: 'background-color 0.2s'
              },
              '&:hover::-webkit-scrollbar-thumb': { bgcolor: 'text.disabled' },
              scrollbarWidth: 'thin',
              scrollbarColor: 'var(--mui-palette-divider) transparent'
            }}
          >
            <Table sx={{ tableLayout: 'auto', minWidth: 1050 }}>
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
                        fontWeight: 700,
                        fontSize: '0.72rem',
                        textTransform: 'uppercase',
                        letterSpacing: 0.7,
                        color: 'text.secondary',
                        py: 1.5,
                        px: 2,
                        whiteSpace: 'nowrap',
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
                      fontWeight: 700,
                      fontSize: '0.72rem',
                      textTransform: 'uppercase',
                      letterSpacing: 0.7,
                      color: 'text.secondary',
                      py: 1.5,
                      px: 2,
                      whiteSpace: 'nowrap',
                      width: 120,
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
                        px: 2,
                        minWidth: 130,
                        verticalAlign: 'top',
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
                    <TableCell sx={{ py: 2, px: 2, minWidth: 260, verticalAlign: 'top' }}>
                      <Typography
                        variant='body2'
                        fontWeight={600}
                        sx={{ whiteSpace: 'normal', wordBreak: 'break-word' }}
                      >
                        {isAr && item.hazardTypeAr ? item.hazardTypeAr : item.hazardType}
                      </Typography>
                      {item.description && (
                        <Typography
                          variant='caption'
                          color='text.disabled'
                          display='block'
                          sx={{ whiteSpace: 'normal', wordBreak: 'break-word', mt: 0.25 }}
                        >
                          {isAr && item.descriptionAr ? item.descriptionAr : item.description}
                        </Typography>
                      )}
                    </TableCell>

                    {/* Task / Scope */}
                    <TableCell sx={{ py: 2, px: 2, minWidth: 200, verticalAlign: 'top' }}>
                      {item.taskOrProcess ? (
                        <Typography
                          variant='body2'
                          color='text.secondary'
                          sx={{ whiteSpace: 'normal', wordBreak: 'break-word' }}
                        >
                          {isAr && item.taskOrProcessAr ? item.taskOrProcessAr : item.taskOrProcess}
                        </Typography>
                      ) : (
                        <Typography variant='body2' color='text.disabled'>
                          —
                        </Typography>
                      )}
                      {item.locationName && (
                        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 0.75, mt: 0.5 }}>
                          <i className='ri-map-pin-line' style={{ fontSize: 13, opacity: 0.5, marginTop: 2 }} />
                          <Typography
                            variant='caption'
                            color='text.disabled'
                            sx={{ whiteSpace: 'normal', wordBreak: 'break-word' }}
                          >
                            {resolveSite(item.locationId, item.locationName)}
                          </Typography>
                        </Box>
                      )}
                    </TableCell>

                    {/* Source */}
                    <TableCell sx={{ py: 2, px: 2, minWidth: 120, verticalAlign: 'top' }}>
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
                    <TableCell
                      sx={{ py: 2, px: 2, minWidth: 120, verticalAlign: 'top' }}
                      onClick={e => e.stopPropagation()}
                    >
                      {item.riskRegisterId ? (
                        <Tooltip title={h?.linkRisk?.openRiskDetail ?? 'Open Risk Detail'} arrow>
                          <Box
                            onClick={e => {
                              e.stopPropagation()
                              router.push(
                                getLocalizedUrl(`/apps/risk/${item.riskRegisterId}/overview`, locale as Locale)
                              )
                            }}
                            sx={{
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              width: 32,
                              height: 32,
                              borderRadius: '6px',
                              bgcolor: 'success.lighter',
                              '&:hover': { bgcolor: 'success.light' }
                            }}
                          >
                            <i className='ri-link' style={{ fontSize: 16, color: 'var(--mui-palette-success-main)' }} />
                          </Box>
                        </Tooltip>
                      ) : (
                        <Box
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            width: 32,
                            height: 32,
                            borderRadius: '6px',
                            bgcolor: 'action.hover'
                          }}
                        >
                          <i
                            className='ri-link-unlink'
                            style={{ fontSize: 16, color: 'var(--mui-palette-text-disabled)' }}
                          />
                        </Box>
                      )}
                    </TableCell>

                    {/* Status */}
                    <TableCell sx={{ py: 2, px: 2, minWidth: 130, verticalAlign: 'top' }}>
                      <Chip
                        label={t?.enums?.hazardStatus?.[String(item.status)] ?? item.statusName ?? ''}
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
                        px: 1,
                        width: 120,
                        verticalAlign: 'top',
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
                        <PermissionGate permission={PERMISSIONS.HAZARDS.VIEW}>
                          <Tooltip title={h?.tooltips?.viewDetails} arrow>
                            <IconButton
                              size='small'
                              onClick={() => navigateTo(item.id)}
                              sx={{ color: 'primary.main', borderRadius: '6px' }}
                            >
                              <i className='ri-eye-line' style={{ fontSize: 16 }} />
                            </IconButton>
                          </Tooltip>
                        </PermissionGate>
                        <PermissionGate permission={PERMISSIONS.HAZARDS.LINK}>
                          <Tooltip title={h?.linkRisk?.linkButton ?? 'Link to Risk'} arrow>
                            <IconButton
                              size='small'
                              onClick={() => openLinkDialog(item)}
                              sx={{ color: 'info.main', borderRadius: '6px' }}
                            >
                              <i className='ri-links-line' style={{ fontSize: 16 }} />
                            </IconButton>
                          </Tooltip>
                        </PermissionGate>
                        <PermissionGate permission={PERMISSIONS.HAZARDS.EDIT}>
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
                        </PermissionGate>
                        <PermissionGate permission={PERMISSIONS.HAZARDS.DELETE}>
                          <Tooltip title={h?.tooltips?.delete} arrow>
                            <IconButton
                              size='small'
                              onClick={() => setDeleteTarget(item)}
                              sx={{ color: 'error.main', borderRadius: '6px' }}
                            >
                              <i className='ri-delete-bin-line' style={{ fontSize: 16 }} />
                            </IconButton>
                          </Tooltip>
                        </PermissionGate>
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
      <DeleteConfirmDialog
        open={!!deleteTarget}
        itemName={(deleteTarget?.hazardNumber ?? deleteTarget?.hazardType) || ''}
        deleting={deleting}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteConfirm}
      />

      {/* ── Link to Risk Dialog ── */}
      {linkTarget && (
        <Box
          onClick={() => setLinkTarget(null)}
          sx={{
            position: 'fixed',
            inset: 0,
            zIndex: 1300,
            bgcolor: 'rgba(0,0,0,0.4)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            p: 2
          }}
        >
          <Box
            onClick={e => e.stopPropagation()}
            sx={{
              bgcolor: 'background.paper',
              borderRadius: '14px',
              p: 3,
              width: '100%',
              maxWidth: 480,
              boxShadow: 24
            }}
          >
            <Typography variant='h6' fontWeight={700} sx={{ mb: 0.5 }}>
              {h?.linkRisk?.linkButton ?? 'Link to Risk'}
            </Typography>
            <Typography variant='body2' color='text.secondary' sx={{ mb: 2 }}>
              {linkTarget.hazardNumber} —{' '}
              {locale === 'ar' ? linkTarget.hazardTypeAr || linkTarget.hazardType : linkTarget.hazardType}
            </Typography>
            <PermissionGate permission={PERMISSIONS.HAZARDS.LINK}>
              <Autocomplete
                options={linkRisks}
                loading={linkRisksLoading || linking}
                getOptionLabel={r => `${r.riskNumber} — ${locale === 'ar' ? r.titleAr || r.title : r.title}`}
                isOptionEqualToValue={(o, v) => o.id === v.id}
                onChange={(_, v) => {
                  if (v) handleLinkRisk(v)
                }}
                renderOption={(props, r) => {
                  const { key, ...rest } = props

                  
return (
                    <Box key={key} component='li' {...rest}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Chip
                          label={r.riskNumber}
                          size='small'
                          variant='outlined'
                          sx={{ fontFamily: 'monospace', fontSize: '0.65rem' }}
                        />
                        <Box>
                          <Typography variant='body2'>{locale === 'ar' ? r.titleAr || r.title : r.title}</Typography>
                          {locale !== 'ar' && r.titleAr && (
                            <Typography variant='caption' color='text.secondary' dir='rtl' display='block'>
                              {r.titleAr}
                            </Typography>
                          )}
                        </Box>
                      </Box>
                    </Box>
                  )
                }}
                renderInput={p => (
                  <TextField
                    {...p}
                    autoFocus
                    placeholder={h?.linkRisk?.searchPlaceholder ?? 'Search risk…'}
                    slotProps={{
                      input: {
                        ...p.InputProps,
                        endAdornment: (
                          <>
                            {(linkRisksLoading || linking) && <CircularProgress size={14} />}
                            {p.InputProps.endAdornment}
                          </>
                        )
                      }
                    }}
                  />
                )}
              />
            </PermissionGate>
            <Button
              size='small'
              variant='text'
              onClick={() => setLinkTarget(null)}
              sx={{ mt: 1.5, borderRadius: '6px' }}
            >
              {h?.linkRisk?.cancel ?? 'Cancel'}
            </Button>
          </Box>
        </Box>
      )}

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
