'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { useRouter, useParams, useSearchParams } from 'next/navigation'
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
  CardContent,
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
  Avatar
} from '@mui/material'
import { getControls } from '@/services/controlService'
import { invalidateControlsCache } from '@/services/controlService'
import type { ControlItem, ControlPagedResponse } from '@/services/controlService'
import { deleteControlAction } from '@/server/actions/controlActions'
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

// ─── Helpers ──────────────────────────────────────────────────────────────────

const getVerificationChip = (status?: number, v?: Record<string, string>) => {
  if (status === 2) return { label: v?.verified ?? 'Verified', color: 'success' as const, emoji: '🟢' }
  if (status === 1) return { label: v?.inProgress ?? 'In Progress', color: 'warning' as const, emoji: '🟡' }
  return { label: v?.notVerified ?? 'Not Verified', color: 'error' as const, emoji: '🔴' }
}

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
  const t = useRiskTranslations()
  const c = t?.controls
  const l = c?.list ?? {}
  const col = c?.columns ?? {}
  const v = c?.verification ?? {}
  const dictionary = useDictionary()

  const VERIFICATION_OPTIONS = [
    { value: '' as const, label: l.allStatuses ?? 'All Statuses' },
    { value: 0 as const, label: v.notVerified ?? 'Not Verified' },
    { value: 1 as const, label: v.inProgress ?? 'In Progress' },
    { value: 2 as const, label: v.verified ?? 'Verified' }
  ]

  // Build translated control type options using enums translations
  const ctEnum = t?.enums?.controlType
  const translatedControlTypes = CONTROL_TYPES.map(item => ({
    ...item,
    displayName: ctEnum?.[String(item.index)] ?? item.englishName
  }))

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
  // Users come from SSR props — no client-side fetch needed
  const [users] = useState<User[]>(ssrUsers)
  const [modalOpen, setModalOpen] = useState(false)
  const [editTarget, setEditTarget] = useState<ControlItem | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<ControlItem | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [linkTarget, setLinkTarget] = useState<ControlItem | null>(null)
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success'
  })

  // hasHydratedRef: useRef so the guard never triggers a re-render.
  // Cleared after the first skip so all subsequent dependency changes trigger fetchData.
  const hasHydratedRef = useRef(!!initialData)

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const res = await getControls({
        Page: toUrlPage(page),
        PageSize: pageSize,
        SearchTerm: search || undefined,
        controlType: controlTypeFilter !== '' ? controlTypeFilter : undefined,
        verificationStatus: verificationFilter !== '' ? verificationFilter : undefined,
        responsibleUserId: responsibleUserFilter || undefined
      })
      setItems(res.items ?? [])
      setTotalCount(res.totalCount ?? 0)
    } catch {
      setSnackbar({ open: true, message: c?.snackbar?.loadFailed ?? 'Failed to load controls.', severity: 'error' })
    } finally {
      setLoading(false)
    }
  }, [page, pageSize, search, controlTypeFilter, verificationFilter, responsibleUserFilter])

  useEffect(() => {
    if (hasHydratedRef.current) {
      hasHydratedRef.current = false
      return
    }
    fetchData()
  }, [page, pageSize, search, controlTypeFilter, verificationFilter, responsibleUserFilter])

  // ── URL sync (state → URL only) ──
  useEffect(() => {
    if (hasHydratedRef.current) return
    const params = new URLSearchParams()
    if (search) params.set('SearchTerm', search)
    if (controlTypeFilter !== '') params.set('controlType', String(controlTypeFilter))
    if (verificationFilter !== '') params.set('verificationStatus', String(verificationFilter))
    if (responsibleUserFilter) params.set('responsibleUserId', responsibleUserFilter)
    if (page > 0) params.set('page', String(toUrlPage(page)))
    if (pageSize !== DEFAULT_PAGE_SIZE) params.set('pageSize', String(pageSize))
    router.replace(`?${params.toString()}`, { scroll: false })
  }, [search, controlTypeFilter, verificationFilter, responsibleUserFilter, page, pageSize])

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

  const hasFilters = !!search || controlTypeFilter !== '' || verificationFilter !== '' || !!responsibleUserFilter

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      {/* Page Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant='h5' fontWeight={700}>
            {l.title ?? c?.title}
          </Typography>
          <Typography variant='body2' color='text.secondary' sx={{ mt: 0.25 }}>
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
          sx={{ textTransform: 'none', fontWeight: 600 }}
        >
          {c?.createControl}
        </Button>
      </Box>

      {/* Filter Card */}
      <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider' }}>
        <CardContent sx={{ display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap', py: '14px !important' }}>
          <TextField
            size='small'
            placeholder={l.searchPlaceholder}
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

          <FormControl size='small' sx={{ minWidth: 175 }}>
            <InputLabel>{l.controlTypeFilter ?? 'Control Type'}</InputLabel>
            <Select
              label={l.controlTypeFilter ?? 'Control Type'}
              value={controlTypeFilter}
              onChange={e => {
                const v = e.target.value as unknown as string
                setControlTypeFilter(v === '' ? '' : Number(v))
                setPage(0)
              }}
            >
              <MenuItem value=''>{l.allTypes}</MenuItem>
              {translatedControlTypes.map(ct => (
                <MenuItem key={ct.index} value={ct.index}>
                  {ct.displayName}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl size='small' sx={{ minWidth: 165 }}>
            <InputLabel>{l.verificationFilter ?? 'Verification'}</InputLabel>
            <Select
              label={l.verificationFilter ?? 'Verification'}
              value={verificationFilter}
              onChange={e => {
                const v = e.target.value as unknown as string
                setVerificationFilter(v === '' ? '' : Number(v))
                setPage(0)
              }}
            >
              {VERIFICATION_OPTIONS.map(o => (
                <MenuItem key={String(o.value)} value={o.value}>
                  {o.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl size='small' sx={{ minWidth: 175 }}>
            <InputLabel>{l.responsibleUserFilter ?? 'Responsible User'}</InputLabel>
            <Select
              label={l.responsibleUserFilter ?? 'Responsible User'}
              value={responsibleUserFilter}
              onChange={e => {
                setResponsibleUserFilter(e.target.value)
                setPage(0)
              }}
            >
              <MenuItem value=''>{l.allUsers}</MenuItem>
              {users.map(u => (
                <MenuItem key={u.id} value={u.id}>
                  {(u as any).fullName ?? (u as any).userName ?? u.id}
                </MenuItem>
              ))}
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
                {totalCount} {totalCount !== 1 ? (l.resultsPlural ?? 'results') : (l.results ?? 'result')}
              </Typography>
            </>
          )}
        </CardContent>
      </Card>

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
        <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', overflow: 'hidden' }}>
          <TableContainer component={Paper} elevation={0}>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: 'customColors.tableHeaderBg' }}>
                  {[
                    col.controlNumber,
                    col.control,
                    col.linkedRisk,
                    col.type,
                    col.responsible,
                    col.dueDate,
                    col.verification
                  ].map(h => (
                    <TableCell
                      key={h}
                      sx={{
                        fontWeight: 600,
                        fontSize: '0.8rem',
                        textTransform: 'uppercase',
                        letterSpacing: 0.5,
                        py: 1.75
                      }}
                    >
                      {h}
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
                    {col.actions}
                  </TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {items.map(ctrl => {
                  const verification = getVerificationChip(ctrl.verificationStatus, v)
                  const ctrlType = translatedControlTypes.find(ct => ct.index === ctrl.controlType)
                  const initials = ctrl.responsibleUserName?.charAt(0)?.toUpperCase() ?? '?'

                  return (
                    <TableRow
                      key={ctrl.id}
                      hover
                      sx={{ '&:last-child td': { border: 0 }, transition: 'background-color 0.15s' }}
                    >
                      {/* Control number */}
                      <TableCell sx={{ py: 2, minWidth: 110 }}>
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
                      <TableCell sx={{ py: 2, maxWidth: 260 }}>
                        <Typography variant='body2' fontWeight={600} noWrap>
                          {ctrl.description}
                        </Typography>
                        {ctrl.descriptionAr && (
                          <Typography variant='caption' color='text.secondary' dir='rtl' display='block' noWrap>
                            {ctrl.descriptionAr}
                          </Typography>
                        )}
                      </TableCell>

                      {/* Linked Risk */}
                      <TableCell sx={{ py: 2, minWidth: 200 }}>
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
                      <TableCell sx={{ py: 2 }}>
                        {ctrlType ? (
                          <Box>
                            <Chip
                              label={ctrlType.displayName}
                              size='small'
                              variant='tonal'
                              color='primary'
                              sx={{ fontWeight: 600, fontSize: '0.72rem', mb: 0.25 }}
                            />
                            <Typography variant='caption' color='text.secondary' display='block'>
                              {ctrlType.arabicName}
                            </Typography>
                          </Box>
                        ) : (
                          <Typography variant='body2' color='text.disabled'>
                            —
                          </Typography>
                        )}
                      </TableCell>

                      {/* Responsible user */}
                      <TableCell sx={{ py: 2 }}>
                        {ctrl.responsibleUserName ? (
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Avatar
                              sx={{
                                width: 28,
                                height: 28,
                                bgcolor: 'primary.main',
                                fontSize: '0.7rem',
                                fontWeight: 700
                              }}
                            >
                              {initials}
                            </Avatar>
                            <Box>
                              <Typography variant='body2' noWrap>
                                {ctrl.responsibleUserName}
                              </Typography>
                              {ctrl.responsibleDepartmentName && (
                                <Typography variant='caption' color='text.disabled' noWrap>
                                  {ctrl.responsibleDepartmentName}
                                </Typography>
                              )}
                            </Box>
                          </Box>
                        ) : (
                          <Typography variant='body2' color='text.disabled'>
                            —
                          </Typography>
                        )}
                      </TableCell>

                      {/* Due date */}
                      <TableCell sx={{ py: 2 }}>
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

                      {/* Verification status */}
                      <TableCell sx={{ py: 2 }}>
                        <Chip
                          icon={<span style={{ fontSize: 11, marginLeft: 4 }}>{verification.emoji}</span>}
                          label={verification.label}
                          color={verification.color}
                          variant='tonal'
                          size='small'
                          sx={{ fontWeight: 600, fontSize: '0.72rem' }}
                        />
                        {ctrl.verifiedAt && (
                          <Typography variant='caption' color='text.disabled' display='block' sx={{ mt: 0.25 }}>
                            {new Date(ctrl.verifiedAt).toLocaleDateString()}
                          </Typography>
                        )}
                      </TableCell>

                      {/* Actions */}
                      <TableCell align='center' sx={{ py: 2 }}>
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
