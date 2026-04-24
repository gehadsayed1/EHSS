'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { useRouter, useParams, useSearchParams } from 'next/navigation'
import { useSession } from 'next-auth/react'
import {
  Box,
  Typography,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  IconButton,
  Tooltip,
  CircularProgress,
  TablePagination,
  InputAdornment,
  Card,
  Divider,
  Chip,
  Alert,
  Snackbar,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Avatar,
  Autocomplete
} from '@mui/material'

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
import { getControls } from '@/services/controlService'
import { invalidateControlsCache } from '@/services/controlService'
import type { ControlItem, ControlPagedResponse } from '@/services/controlService'
import { deleteControlAction, verifyControlAction } from '@/server/actions/controlActions'
import type { User } from '@/services/usersService'
import type { Department } from '@/server/queries/lookupQueries'
import { CONTROL_TYPES } from '@/constants/controlTypes'
import { getLocalizedUrl } from '@/utils/i18n'
import type { Locale } from '@configs/i18n'
import { useRiskTranslations } from '@/hooks/useRiskTranslations'
import { useDictionary } from '@/contexts/DictionaryContext'
import ControlModal from './ControlModal'
import LinkControlToRiskDialog from './LinkControlToRiskDialog'
import JSADeleteConfirmDialog from '@/views/smss/module6/jsa/components/JSADeleteConfirmDialog'
import { toUiPage, toUrlPage, parsePage, parsePageSize, DEFAULT_PAGE_SIZE } from '@/lib/pagination'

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

// ─── Empty state ──────────────────────────────────────────────────────────────

const EmptyState = ({
  hasFilters,
  onCreateClick,
  l
}: {
  hasFilters: boolean
  onCreateClick: () => void
  l: Record<string, string>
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
      <i className='ri-shield-check-line' style={{ fontSize: 32, opacity: 0.4 }} />
    </Box>
    <Typography variant='h6' fontWeight={600} color='text.secondary' sx={{ mb: 1 }}>
      {hasFilters ? l.noResultsTitle : l.noControlsTitle}
    </Typography>
    <Typography variant='body2' color='text.disabled' sx={{ mb: 3, maxWidth: 340, mx: 'auto' }}>
      {hasFilters ? l.noResultsHint : l.noControlsHint}
    </Typography>
    {!hasFilters && (
      <Button variant='contained' startIcon={<i className='ri-add-line' />} onClick={onCreateClick}>
        {l.createControl ?? 'Create Control'}
      </Button>
    )}
  </Card>
)

const LoadingState = ({ l }: { l: Record<string, string> }) => (
  <Box
    sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', py: 10, gap: 1.5 }}
  >
    <CircularProgress size={36} />
    <Typography variant='body2' color='text.secondary'>
      {l.loadingTitle}
    </Typography>
    <Typography variant='caption' color='text.disabled'>
      {l.loadingSubtitle}
    </Typography>
  </Box>
)

// ─── Component ────────────────────────────────────────────────────────────────

type ControlsListTableProps = {
  initialData?: ControlPagedResponse
  users?: User[]
  departments?: Department[]
}

const ControlsListTable = ({
  initialData,
  users: ssrUsers = [],
  departments: ssrDepartments = []
}: ControlsListTableProps = {}) => {
  const { lang: locale } = useParams()
  const router = useRouter()
  const searchParams = useSearchParams()
  const { data: session } = useSession()
  const t = useRiskTranslations()
  const c = t?.controls
  const l = c?.list ?? {}
  const col = c?.columns ?? {}
  const v = c?.verification ?? {}
  const vt = c?.verification ?? {} // verification translation shorthand
  const dictionary = useDictionary()

  // CSR fallback — fetch on mount if SSR props are empty
  const [users, setUsers] = useState<User[]>(ssrUsers)
  const [departments, setDepartments] = useState<Department[]>(ssrDepartments)

  useEffect(() => {
    if (ssrUsers.length > 0) setUsers(ssrUsers)
    if (ssrDepartments.length > 0) setDepartments(ssrDepartments)
    if (ssrUsers.length === 0) {
      import('@/services/usersService')
        .then(m => m.getUsers())
        .then(u => {
          if (u.length > 0) setUsers(u)
        })
        .catch(() => {})
    }
    if (ssrDepartments.length === 0) {
      import('@/libs/axios')
        .then(m => m.default.get('/Departments/paged?Page=1&PageSize=500'))
        .then(r => {
          const d = r.data?.items ?? r.data ?? []
          if (d.length > 0) setDepartments(d)
        })
        .catch(() => {})
    }
  }, [])

  // Create translated control types based on current locale
  const translatedControlTypes = CONTROL_TYPES.map(type => ({
    ...type,
    name: locale === 'ar' ? type.arabicName : type.englishName
  }))

  // Options for Autocomplete components
  const CONTROL_TYPE_OPTIONS = [
    { value: '', label: l?.allTypes ?? 'All Types' },
    ...CONTROL_TYPES.map(item => ({
      value: item.index,
      label: locale === 'ar' ? item.arabicName : item.englishName
    }))
  ]

  const VERIFICATION_OPTIONS = [
    { value: '', label: v?.all ?? (locale === 'ar' ? 'جميع الحالات' : 'All Verification') },
    { value: 0, label: t?.enums?.verificationStatus?.['0'] ?? (locale === 'ar' ? 'غير محقق' : 'Not Verified') },
    { value: 1, label: t?.enums?.verificationStatus?.['1'] ?? (locale === 'ar' ? 'قيد التحقق' : 'In Progress') },
    { value: 2, label: t?.enums?.verificationStatus?.['2'] ?? (locale === 'ar' ? 'محقق' : 'Verified') }
  ]

  const USER_OPTIONS = [
    { value: '', label: l?.allUsers ?? 'All Users' },
    ...users.map(u => ({
      value: u.id,
      label: locale === 'ar' && u.fullNameAr ? u.fullNameAr : ((u as any).fullName ?? (u as any).userName ?? u.id)
    }))
  ]

  const DEPARTMENT_OPTIONS = [
    { value: '', label: l?.allDepartments ?? 'All Departments' },
    ...departments.map(d => ({
      value: d.id,
      label: locale === 'ar' && d.nameAr ? d.nameAr : d.name
    }))
  ]

  const [items, setItems] = useState<ControlItem[]>(initialData?.items ?? [])
  const [totalCount, setTotalCount] = useState(initialData?.totalCount ?? 0)
  const [page, setPage] = useState(() => toUiPage(parsePage(Object.fromEntries(searchParams))))
  const [pageSize, setPageSize] = useState(() => parsePageSize(Object.fromEntries(searchParams)))
  const [loading, setLoading] = useState(!initialData)
  const [search, setSearch] = useState(() => searchParams.get('SearchTerm') || '')
  const [controlTypeFilter, setControlTypeFilter] = useState<number | ''>(() => {
    const ct = searchParams.get('controlType')
    return ct !== null ? Number(ct) : ''
  })
  const [verificationFilter, setVerificationFilter] = useState<number | ''>(() => {
    const vs = searchParams.get('verificationStatus')
    return vs !== null ? Number(vs) : ''
  })
  const [responsibleUserFilter, setResponsibleUserFilter] = useState(() => searchParams.get('responsibleUserId') || '')
  const [responsibleDepartmentFilter, setResponsibleDepartmentFilter] = useState(
    () => searchParams.get('responsibleDepartmentId') || ''
  )
  const [modalOpen, setModalOpen] = useState(false)

  const selectedControlType =
    CONTROL_TYPE_OPTIONS.find(o => String(o.value) === String(controlTypeFilter)) ?? CONTROL_TYPE_OPTIONS[0]
  const selectedVerification =
    VERIFICATION_OPTIONS.find(o => String(o.value) === String(verificationFilter)) ?? VERIFICATION_OPTIONS[0]
  const selectedUser = USER_OPTIONS.find(o => o.value === responsibleUserFilter) ?? USER_OPTIONS[0]
  const selectedDepartment =
    DEPARTMENT_OPTIONS.find(o => o.value === responsibleDepartmentFilter) ?? DEPARTMENT_OPTIONS[0]
  const [editTarget, setEditTarget] = useState<ControlItem | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<ControlItem | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [linkTarget, setLinkTarget] = useState<ControlItem | null>(null)
  const [verifyingId, setVerifyingId] = useState<string | null>(null)
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success'
  })

  // hasHydratedRef: useRef so the guard never triggers a re-render.
  // Cleared after the first skip so all subsequent dependency changes trigger fetchData.
  const hasHydratedRef = useRef(!!initialData)

  // When the server re-renders with new initialData (e.g. after a locale switch),
  // sync it directly into state so the table updates without a client fetch.
  const prevInitialDataRef = useRef(initialData)
  useEffect(() => {
    if (initialData && initialData !== prevInitialDataRef.current) {
      prevInitialDataRef.current = initialData
      setItems(initialData.items ?? [])
      setTotalCount(initialData.totalCount ?? 0)
      // Reset the hydration guard so subsequent filter/page changes fetch normally
      hasHydratedRef.current = false
    }
  }, [initialData])

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const res = await getControls({
        Page: toUrlPage(page),
        PageSize: pageSize,
        SearchTerm: search || undefined,
        controlType: controlTypeFilter !== '' ? controlTypeFilter : undefined,
        verificationStatus: verificationFilter !== '' ? verificationFilter : undefined,
        responsibleUserId: responsibleUserFilter || undefined,
        responsibleDepartmentId: responsibleDepartmentFilter || undefined
      })
      setItems(res.items ?? [])
      setTotalCount(res.totalCount ?? 0)
    } catch {
      setSnackbar({ open: true, message: c?.snackbar?.loadFailed ?? 'Failed to load controls.', severity: 'error' })
    } finally {
      setLoading(false)
    }
  }, [
    page,
    pageSize,
    search,
    controlTypeFilter,
    verificationFilter,
    responsibleUserFilter,
    responsibleDepartmentFilter
  ])

  useEffect(() => {
    if (hasHydratedRef.current) {
      hasHydratedRef.current = false
      return
    }
    fetchData()
  }, [
    page,
    pageSize,
    search,
    controlTypeFilter,
    verificationFilter,
    responsibleUserFilter,
    responsibleDepartmentFilter
  ])

  // ── URL sync (state → URL only) ──
  useEffect(() => {
    if (hasHydratedRef.current) return
    const params = new URLSearchParams()
    if (search) params.set('SearchTerm', search)
    if (controlTypeFilter !== '') params.set('controlType', String(controlTypeFilter))
    if (verificationFilter !== '') params.set('verificationStatus', String(verificationFilter))
    if (responsibleUserFilter) params.set('responsibleUserId', responsibleUserFilter)
    if (responsibleDepartmentFilter) params.set('responsibleDepartmentId', responsibleDepartmentFilter)
    if (page > 0) params.set('page', String(toUrlPage(page)))
    if (pageSize !== DEFAULT_PAGE_SIZE) params.set('pageSize', String(pageSize))
    router.replace(`?${params.toString()}`, { scroll: false })
  }, [
    search,
    controlTypeFilter,
    verificationFilter,
    responsibleUserFilter,
    responsibleDepartmentFilter,
    page,
    pageSize
  ])

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      const result = await deleteControlAction(deleteTarget.id)
      if (!result.success) throw new Error(result.error ?? 'Failed to delete control')
      invalidateControlsCache()
      setSnackbar({ open: true, message: c?.snackbar?.deleted ?? 'Control deleted successfully.', severity: 'success' })
      setDeleteTarget(null)
      fetchData()
    } catch {
      setSnackbar({ open: true, message: c?.snackbar?.deleteFailed ?? 'Failed to delete control.', severity: 'error' })
    } finally {
      setDeleting(false)
    }
  }

  // ── Step-wise verification handler ──
  // Transitions: 0 (NotVerified) → 1 (InProgress) → 2 (Verified)
  // Requires verificationMethod to be set before advancing from 0.
  const NEXT_VERIFY_STATUS: Record<number, number> = { 0: 1, 1: 2 }

  const handleVerify = async (ctrl: ControlItem) => {
    const currentStatus = ctrl.verificationStatus ?? 0
    const nextStatus = NEXT_VERIFY_STATUS[currentStatus]
    if (nextStatus === undefined) return // already Verified — no further transition

    // Guard: cannot start verification without a method defined
    if (currentStatus === 0 && !ctrl.verificationMethod?.trim() && !ctrl.verificationMethodAr?.trim()) {
      setSnackbar({
        open: true,
        message: vt?.noMethod ?? 'No verification method set. Please edit the control first.',
        severity: 'error'
      })
      return
    }

    if (!session?.user?.id) {
      setSnackbar({ open: true, message: 'No active session. Please log in again.', severity: 'error' })
      return
    }

    setVerifyingId(ctrl.id)
    try {
      const result = await verifyControlAction(ctrl.id, nextStatus, session.user.id)
      if (!result.success) throw new Error(result.error)
      // Optimistically update the row in state
      setItems(prev =>
        prev.map(item =>
          item.id === ctrl.id
            ? {
                ...item,
                verificationStatus: nextStatus,
                verifiedAt: nextStatus === 2 ? new Date().toISOString() : item.verifiedAt
              }
            : item
        )
      )
      setSnackbar({
        open: true,
        message: c?.snackbar?.verificationUpdated ?? 'Verification status updated.',
        severity: 'success'
      })
    } catch {
      setSnackbar({
        open: true,
        message: vt?.updateFailed ?? 'Failed to update verification status.',
        severity: 'error'
      })
    } finally {
      setVerifyingId(null)
    }
  }

  const hasFilters =
    !!search ||
    controlTypeFilter !== '' ||
    verificationFilter !== '' ||
    !!responsibleUserFilter ||
    !!responsibleDepartmentFilter

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      {/* Page Header */}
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
                bgcolor: 'success.lighter',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}
            >
              <i className='ri-shield-check-line' style={{ fontSize: 18, color: 'var(--mui-palette-success-main)' }} />
            </Box>
            <Typography variant='h5' fontWeight={700}>
              {l.title ?? c?.title}
            </Typography>
          </Box>
          <Typography variant='body2' color='text.secondary' sx={{ ml: 6.25 }}>
            {l.subtitle}
          </Typography>
        </Box>
        <Button
          variant='contained'
          startIcon={<i className='ri-add-line' />}
          onClick={() => {
            setEditTarget(null)
            setModalOpen(true)
          }}
          sx={{ textTransform: 'none', fontWeight: 600, borderRadius: '10px', height: 40, px: 2.5 }}
        >
          {c?.createControl}
        </Button>
      </Box>

      {/* Filter Panel */}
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
            {hasFilters && (
              <Chip
                label={
                  (!!search ? 1 : 0) +
                  (controlTypeFilter !== '' ? 1 : 0) +
                  (verificationFilter !== '' ? 1 : 0) +
                  (!!responsibleUserFilter ? 1 : 0) +
                  (!!responsibleDepartmentFilter ? 1 : 0)
                }
                size='small'
                color='primary'
                sx={{ height: 18, fontSize: '0.7rem', fontWeight: 700, '& .MuiChip-label': { px: 0.75 } }}
              />
            )}
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {!loading && (
              <Typography variant='caption' color='text.disabled' sx={{ whiteSpace: 'nowrap' }}>
                {totalCount} {totalCount !== 1 ? (l.resultsPlural ?? 'results') : (l.results ?? 'result')}
              </Typography>
            )}
            {hasFilters && (
              <Button
                size='small'
                variant='text'
                onClick={() => {
                  setSearch('')
                  setControlTypeFilter('')
                  setVerificationFilter('')
                  setResponsibleUserFilter('')
                  setResponsibleDepartmentFilter('')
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
              placeholder={l.searchPlaceholder ?? 'Search controls…'}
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

          {/* Control Type */}
          <Box sx={{ minWidth: 175 }}>
            <Typography
              variant='caption'
              fontWeight={600}
              color='text.secondary'
              sx={{ display: 'block', mb: 0.75, fontSize: '0.78rem' }}
            >
              {l.controlTypeFilter ?? 'Control Type'}
            </Typography>
            <Autocomplete
              size='small'
              options={CONTROL_TYPE_OPTIONS}
              getOptionLabel={o => o.label}
              isOptionEqualToValue={(o, v) => o.value === v.value}
              value={selectedControlType}
              onChange={(_, v) => {
                const val = v?.value
                setControlTypeFilter(val === '' ? '' : Number(val))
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
                  placeholder={l.allTypes ?? 'All Types'}
                  sx={makeFieldSx(controlTypeFilter !== '')}
                />
              )}
            />
          </Box>

          {/* Verification */}
          <Box sx={{ minWidth: 170 }}>
            <Typography
              variant='caption'
              fontWeight={600}
              color='text.secondary'
              sx={{ display: 'block', mb: 0.75, fontSize: '0.78rem' }}
            >
              {l.verificationFilter ?? 'Verification'}
            </Typography>
            <Autocomplete
              size='small'
              options={VERIFICATION_OPTIONS}
              getOptionLabel={o => o.label}
              isOptionEqualToValue={(o, v) => o.value === v.value}
              value={selectedVerification}
              onChange={(_, v) => {
                const val = v?.value
                setVerificationFilter(val === '' ? '' : Number(val))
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
                  placeholder={v?.all ?? 'All Verification'}
                  sx={makeFieldSx(verificationFilter !== '')}
                />
              )}
            />
          </Box>

          {/* Responsible User */}
          <Box sx={{ minWidth: 175 }}>
            <Typography
              variant='caption'
              fontWeight={600}
              color='text.secondary'
              sx={{ display: 'block', mb: 0.75, fontSize: '0.78rem' }}
            >
              {l.responsibleUserFilter ?? 'Responsible User'}
            </Typography>
            <Autocomplete
              size='small'
              options={USER_OPTIONS}
              getOptionLabel={o => o.label}
              isOptionEqualToValue={(o, v) => o.value === v.value}
              value={selectedUser}
              onChange={(_, v) => {
                setResponsibleUserFilter(v?.value ?? '')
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
                  placeholder={l.allUsers ?? 'All Users'}
                  sx={makeFieldSx(!!responsibleUserFilter)}
                />
              )}
            />
          </Box>

          {/* Responsible Department */}
          <Box sx={{ minWidth: 190 }}>
            <Typography
              variant='caption'
              fontWeight={600}
              color='text.secondary'
              sx={{ display: 'block', mb: 0.75, fontSize: '0.78rem' }}
            >
              {l.responsibleDepartmentFilter ?? col.responsibleDepartment ?? 'Department'}
            </Typography>
            <Autocomplete
              size='small'
              options={DEPARTMENT_OPTIONS}
              getOptionLabel={o => o.label}
              isOptionEqualToValue={(o, v) => o.value === v.value}
              value={selectedDepartment}
              onChange={(_, v) => {
                setResponsibleDepartmentFilter(v?.value ?? '')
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
                  placeholder={l.allDepartments ?? 'All Departments'}
                  sx={makeFieldSx(!!responsibleDepartmentFilter)}
                />
              )}
            />
          </Box>
        </Box>

        {/* Active filter chips */}
        {hasFilters && (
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
            {controlTypeFilter !== '' && (
              <Chip
                size='small'
                label={`${l.controlTypeFilter ?? 'Type'}: ${CONTROL_TYPE_OPTIONS.find(o => String(o.value) === String(controlTypeFilter))?.label}`}
                onDelete={() => {
                  setControlTypeFilter('')
                  setPage(0)
                }}
                color='primary'
                variant='outlined'
                sx={{ height: 24, fontSize: '0.75rem', borderRadius: '6px' }}
              />
            )}
            {verificationFilter !== '' && (
              <Chip
                size='small'
                label={`${l.verificationFilter ?? 'Verification'}: ${VERIFICATION_OPTIONS.find(o => String(o.value) === String(verificationFilter))?.label}`}
                onDelete={() => {
                  setVerificationFilter('')
                  setPage(0)
                }}
                color='primary'
                variant='outlined'
                sx={{ height: 24, fontSize: '0.75rem', borderRadius: '6px' }}
              />
            )}
            {responsibleUserFilter && (
              <Chip
                size='small'
                label={`${l.responsibleUserFilter ?? 'User'}: ${USER_OPTIONS.find(o => o.value === responsibleUserFilter)?.label}`}
                onDelete={() => {
                  setResponsibleUserFilter('')
                  setPage(0)
                }}
                color='primary'
                variant='outlined'
                sx={{ height: 24, fontSize: '0.75rem', borderRadius: '6px' }}
              />
            )}
            {responsibleDepartmentFilter && (
              <Chip
                size='small'
                label={`${l.responsibleDepartmentFilter ?? 'Dept'}: ${DEPARTMENT_OPTIONS.find(o => o.value === responsibleDepartmentFilter)?.label}`}
                onDelete={() => {
                  setResponsibleDepartmentFilter('')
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

      {/* Table / Empty / Loading */}
      {loading ? (
        <LoadingState l={l} />
      ) : items.length === 0 ? (
        <EmptyState
          hasFilters={hasFilters}
          onCreateClick={() => {
            setEditTarget(null)
            setModalOpen(true)
          }}
          l={{ ...l, createControl: c?.createControl ?? '' }}
        />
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
            <Table sx={{ tableLayout: 'auto', minWidth: 1200 }}>
              <TableHead>
                <TableRow sx={{ bgcolor: 'customColors.tableHeaderBg' }}>
                  {[
                    col.controlNumber,
                    col.control,
                    col.linkedRisk,
                    col.type,
                    col.responsible,
                    col.responsibleDepartment ?? col.responsible,
                    col.dueDate,
                    col.verification
                  ].map((h, index) => (
                    <TableCell
                      key={h}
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
                          zIndex: 2,
                          bgcolor: 'customColors.tableHeaderBg',
                          borderRight: '1px solid',
                          borderColor: 'divider'
                        })
                      }}
                    >
                      {h}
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
                    {col.actions}
                  </TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {items.map(ctrl => {
                  const ctrlType = translatedControlTypes.find(ct => ct.index === ctrl.controlType)
                  const initials = ctrl.responsibleUserName?.charAt(0)?.toUpperCase() ?? '?'

                  return (
                    <TableRow
                      key={ctrl.id}
                      hover
                      sx={{ '&:last-child td': { border: 0 }, transition: 'background-color 0.15s' }}
                    >
                      {/* Control number */}
                      <TableCell
                        sx={{
                          py: 2,
                          px: 2,
                          minWidth: 140,
                          verticalAlign: 'top',
                          position: 'sticky',
                          left: 0,
                          zIndex: 2,
                          bgcolor: 'background.paper',
                          borderRight: '1px solid',
                          borderColor: 'divider'
                        }}
                      >
                        {ctrl.controlNumber ? (
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                            <i
                              className='ri-shield-check-line'
                              style={{ fontSize: 14, color: 'var(--mui-palette-success-main)', opacity: 0.8 }}
                            />
                            <Typography
                              variant='caption'
                              color='success.dark'
                              fontWeight={700}
                              sx={{ fontFamily: 'monospace' }}
                            >
                              {ctrl.controlNumber}
                            </Typography>
                          </Box>
                        ) : (
                          <Typography variant='body2' color='text.disabled'>
                            —
                          </Typography>
                        )}
                      </TableCell>

                      {/* Control description */}
                      <TableCell sx={{ py: 2, px: 2, minWidth: 260, verticalAlign: 'top' }}>
                        <Tooltip title={ctrl.description || ''} arrow placement='top-start'>
                          <Typography
                            variant='body2'
                            fontWeight={600}
                            sx={{ whiteSpace: 'normal', wordBreak: 'break-word' }}
                          >
                            {ctrl.description}
                          </Typography>
                        </Tooltip>
                        {ctrl.descriptionAr && (
                          <Tooltip title={ctrl.descriptionAr} arrow placement='bottom-start'>
                            <Typography
                              variant='caption'
                              color='text.secondary'
                              dir='rtl'
                              sx={{ whiteSpace: 'normal', wordBreak: 'break-word', display: 'block', mt: 0.25 }}
                            >
                              {ctrl.descriptionAr}
                            </Typography>
                          </Tooltip>
                        )}
                      </TableCell>

                      {/* Linked Risk */}
                      <TableCell sx={{ py: 2, px: 2, minWidth: 200, verticalAlign: 'top' }}>
                        {ctrl.riskRegisterId ? (
                          <Tooltip title={l.openRiskDetail ?? 'Open Risk Detail'} arrow>
                            <Box
                              onClick={e => {
                                e.stopPropagation()
                                router.push(
                                  getLocalizedUrl(`/apps/risk/${ctrl.riskRegisterId}/controls`, locale as Locale)
                                )
                              }}
                              sx={{
                                display: 'inline-flex',
                                flexDirection: 'column',
                                gap: 0.25,
                                cursor: 'pointer',
                                '&:hover .risk-title': { color: 'primary.main', textDecoration: 'underline' }
                              }}
                            >
                              {ctrl.riskNumber && (
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                  <i
                                    className='ri-links-line'
                                    style={{ fontSize: 12, color: 'var(--mui-palette-primary-main)' }}
                                  />
                                  <Typography
                                    variant='caption'
                                    color='primary.main'
                                    fontWeight={700}
                                    sx={{ fontFamily: 'monospace' }}
                                  >
                                    {ctrl.riskNumber}
                                  </Typography>
                                </Box>
                              )}
                              <Typography
                                className='risk-title'
                                variant='body2'
                                fontWeight={500}
                                noWrap
                                sx={{ maxWidth: 200, transition: 'color 0.15s' }}
                              >
                                {ctrl.riskTitle || '—'}
                              </Typography>
                              {(ctrl as any).riskTitleAr && (
                                <Typography
                                  variant='caption'
                                  color='text.secondary'
                                  dir='rtl'
                                  display='block'
                                  noWrap
                                  sx={{ maxWidth: 200 }}
                                >
                                  {(ctrl as any).riskTitleAr}
                                </Typography>
                              )}
                            </Box>
                          </Tooltip>
                        ) : (
                          <Tooltip title={l.linkRisk ?? 'Link to Risk'} arrow>
                            <Box
                              onClick={() => setLinkTarget(ctrl)}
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
                            >
                              <i className='ri-link-m' style={{ fontSize: 14 }} />
                              <Typography variant='caption' fontWeight={600} sx={{ whiteSpace: 'nowrap' }}>
                                {l.linkRisk ?? 'Link to Risk'}
                              </Typography>
                            </Box>
                          </Tooltip>
                        )}
                      </TableCell>

                      {/* Control type */}
                      <TableCell sx={{ py: 2, px: 2, minWidth: 150, verticalAlign: 'top' }}>
                        {ctrlType ? (
                          <Chip
                            label={ctrlType.name}
                            size='small'
                            variant='tonal'
                            color='primary'
                            sx={{ fontWeight: 600, fontSize: '0.72rem' }}
                          />
                        ) : (
                          <Typography variant='body2' color='text.disabled'>
                            —
                          </Typography>
                        )}
                      </TableCell>

                      {/* Responsible user */}
                      <TableCell sx={{ py: 2, px: 2, minWidth: 180, verticalAlign: 'top' }}>
                        {ctrl.responsibleUserName ? (
                          <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
                            <Avatar
                              sx={{
                                width: 28,
                                height: 28,
                                bgcolor: 'primary.main',
                                fontSize: '0.7rem',
                                fontWeight: 700,
                                flexShrink: 0
                              }}
                            >
                              {initials}
                            </Avatar>
                            <Typography variant='body2' sx={{ whiteSpace: 'normal', wordBreak: 'break-word' }}>
                              {ctrl.responsibleUserName}
                            </Typography>
                          </Box>
                        ) : (
                          <Typography variant='body2' color='text.disabled'>
                            —
                          </Typography>
                        )}
                      </TableCell>

                      {/* Responsible department */}
                      <TableCell sx={{ py: 2, px: 2, minWidth: 180, verticalAlign: 'top' }}>
                        {ctrl.responsibleDepartmentName ? (
                          <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
                            <Box
                              sx={{
                                width: 28,
                                height: 28,
                                borderRadius: '8px',
                                flexShrink: 0,
                                background:
                                  'linear-gradient(135deg, var(--mui-palette-secondary-light), var(--mui-palette-secondary-dark))',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                              }}
                            >
                              <i className='ri-building-line' style={{ fontSize: 13, color: 'white' }} />
                            </Box>
                            <Typography variant='body2' sx={{ whiteSpace: 'normal', wordBreak: 'break-word' }}>
                              {ctrl.responsibleDepartmentName}
                            </Typography>
                          </Box>
                        ) : (
                          <Typography variant='body2' color='text.disabled'>
                            —
                          </Typography>
                        )}
                      </TableCell>

                      {/* Due date */}
                      <TableCell sx={{ py: 2, px: 2, minWidth: 140, verticalAlign: 'top' }}>
                        {ctrl.dueDate ? (
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                            <i className='ri-calendar-check-line' style={{ fontSize: 13, opacity: 0.5 }} />
                            <Typography variant='body2'>{new Date(ctrl.dueDate).toLocaleDateString()}</Typography>
                          </Box>
                        ) : (
                          <Typography variant='body2' color='text.disabled'>
                            —
                          </Typography>
                        )}
                      </TableCell>

                      {/* Verification status — step-wise interactive button */}
                      <TableCell
                        sx={{ py: 2, px: 2, minWidth: 160, verticalAlign: 'top' }}
                        onClick={e => e.stopPropagation()}
                      >
                        {(() => {
                          const status = ctrl.verificationStatus ?? 0
                          const isVerifying = verifyingId === ctrl.id
                          const hasMethod = !!(ctrl.verificationMethod?.trim() || ctrl.verificationMethodAr?.trim())

                          // Status 2 — Verified: static success badge
                          if (status === 2) {
                            return (
                              <Box>
                                <Tooltip
                                  title={ctrl.verifiedAt ? new Date(ctrl.verifiedAt).toLocaleDateString() : ''}
                                  arrow
                                >
                                  <Chip
                                    icon={
                                      <i className='ri-checkbox-circle-fill' style={{ fontSize: 13, marginLeft: 4 }} />
                                    }
                                    label={vt?.verified ?? 'Verified'}
                                    color='success'
                                    variant='tonal'
                                    size='small'
                                    sx={{ fontWeight: 700, fontSize: '0.72rem', cursor: 'default' }}
                                  />
                                </Tooltip>
                                {ctrl.verifiedAt && (
                                  <Typography variant='caption' color='text.disabled' display='block' sx={{ mt: 0.5 }}>
                                    {new Date(ctrl.verifiedAt).toLocaleDateString()}
                                  </Typography>
                                )}
                              </Box>
                            )
                          }

                          // Status 0 — Not Verified
                          if (status === 0) {
                            return (
                              <Box>
                                <Tooltip
                                  title={
                                    hasMethod
                                      ? (vt?.startVerification ?? 'Start Verification')
                                      : (vt?.noMethod ?? 'Add a verification method first')
                                  }
                                  arrow
                                >
                                  <span>
                                    <Button
                                      size='small'
                                      variant='outlined'
                                      color='error'
                                      disabled={isVerifying || !hasMethod}
                                      onClick={() => handleVerify(ctrl)}
                                      startIcon={
                                        isVerifying ? (
                                          <CircularProgress size={11} color='inherit' />
                                        ) : (
                                          <i className='ri-close-circle-line' style={{ fontSize: 13 }} />
                                        )
                                      }
                                      sx={{
                                        textTransform: 'none',
                                        fontSize: '0.72rem',
                                        fontWeight: 600,
                                        height: 30,
                                        borderRadius: '8px',
                                        whiteSpace: 'nowrap',
                                        opacity: hasMethod ? 1 : 0.55
                                      }}
                                    >
                                      {vt?.notVerified ?? 'Not Verified'}
                                    </Button>
                                  </span>
                                </Tooltip>
                                {!hasMethod && (
                                  <Typography
                                    variant='caption'
                                    color='text.disabled'
                                    display='block'
                                    sx={{ mt: 0.5, fontSize: '0.68rem' }}
                                  >
                                    {vt?.noMethod ?? 'No method set'}
                                  </Typography>
                                )}
                              </Box>
                            )
                          }

                          // Status 1 — In Progress: click to mark Verified
                          return (
                            <Box>
                              <Tooltip title={vt?.markVerified ?? 'Mark as Verified'} arrow>
                                <span>
                                  <Button
                                    size='small'
                                    variant='outlined'
                                    color='warning'
                                    disabled={isVerifying}
                                    onClick={() => handleVerify(ctrl)}
                                    startIcon={
                                      isVerifying ? (
                                        <CircularProgress size={11} color='inherit' />
                                      ) : (
                                        <i className='ri-loader-4-line' style={{ fontSize: 13 }} />
                                      )
                                    }
                                    sx={{
                                      textTransform: 'none',
                                      fontSize: '0.72rem',
                                      fontWeight: 600,
                                      height: 30,
                                      borderRadius: '8px',
                                      whiteSpace: 'nowrap'
                                    }}
                                  >
                                    {vt?.inProgress ?? 'In Progress'}
                                  </Button>
                                </span>
                              </Tooltip>
                            </Box>
                          )
                        })()}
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
                      >
                        <Box sx={{ display: 'flex', justifyContent: 'center', gap: 0.5 }}>
                          {!ctrl.riskRegisterId && (
                            <Tooltip title={l.linkRisk ?? 'Link to Risk'} arrow>
                              <IconButton
                                size='small'
                                onClick={() => setLinkTarget(ctrl)}
                                sx={{ color: 'warning.main', '&:hover': { bgcolor: 'warning.lighter' } }}
                              >
                                <i className='ri-link-m' style={{ fontSize: 16 }} />
                              </IconButton>
                            </Tooltip>
                          )}
                          {ctrl.riskRegisterId && (
                            <Tooltip title={l.viewRisk ?? 'View Risk'} arrow>
                              <IconButton
                                size='small'
                                onClick={() =>
                                  router.push(
                                    getLocalizedUrl(`/apps/risk/${ctrl.riskRegisterId}/controls`, locale as Locale)
                                  )
                                }
                                sx={{ color: 'primary.main', '&:hover': { bgcolor: 'primary.lighter' } }}
                              >
                                <i className='ri-eye-line' style={{ fontSize: 16 }} />
                              </IconButton>
                            </Tooltip>
                          )}
                          <Tooltip title={t?.common?.edit} arrow>
                            <IconButton
                              size='small'
                              onClick={() => {
                                setEditTarget(ctrl)
                                setModalOpen(true)
                              }}
                              sx={{ color: 'warning.main', '&:hover': { bgcolor: 'warning.lighter' } }}
                            >
                              <i className='ri-edit-line' style={{ fontSize: 16 }} />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title={t?.common?.delete} arrow>
                            <IconButton
                              size='small'
                              onClick={() => setDeleteTarget(ctrl)}
                              sx={{ color: 'error.main', '&:hover': { bgcolor: 'error.lighter' } }}
                            >
                              <i className='ri-delete-bin-line' style={{ fontSize: 16 }} />
                            </IconButton>
                          </Tooltip>
                        </Box>
                      </TableCell>
                    </TableRow>
                  )
                })}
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

      {/* Create / Edit Modal */}
      <ControlModal
        open={modalOpen}
        editItem={editTarget}
        ssrUsers={ssrUsers}
        ssrDepartments={ssrDepartments}
        onClose={() => {
          setModalOpen(false)
          setEditTarget(null)
        }}
        onSuccess={saved => {
          setModalOpen(false)
          setEditTarget(null)
          setSnackbar({
            open: true,
            message: editTarget
              ? (c?.snackbar?.updated ?? 'Control updated successfully.')
              : (c?.snackbar?.created ?? 'Control created successfully.'),
            severity: 'success'
          })
          setItems(prev => {
            const exists = prev.find(i => i.id === saved.id)
            return exists ? prev.map(i => (i.id === saved.id ? saved : i)) : [saved, ...prev]
          })
          setTotalCount(ct => (editTarget ? ct : ct + 1))
        }}
      />

      {/* Delete Confirm */}
      <JSADeleteConfirmDialog
        open={!!deleteTarget}
        jsaNumber={deleteTarget?.controlNumber ?? deleteTarget?.description?.slice(0, 30)}
        deleting={deleting}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteConfirm}
      />

      {/* Link to Risk Dialog */}
      <LinkControlToRiskDialog
        open={!!linkTarget}
        control={linkTarget}
        onClose={() => setLinkTarget(null)}
        onLinked={updated => {
          setItems(prev => prev.map(i => (i.id === updated.id ? updated : i)))
          setSnackbar({
            open: true,
            message: l.linkRiskSuccess ?? 'Control linked to risk successfully.',
            severity: 'success'
          })
          setLinkTarget(null)
        }}
        onError={msg => setSnackbar({ open: true, message: msg, severity: 'error' })}
      />

      {/* Snackbar */}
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

export default ControlsListTable
