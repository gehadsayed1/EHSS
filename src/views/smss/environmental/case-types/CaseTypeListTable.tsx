'use client'

/**
 * CaseTypeListTable — full admin CRUD for Environmental Case Types.
 * Translations: useEnvironmentalTranslations → t.caseTypes / t.common
 */

import { useEffect, useRef, useState } from 'react'
import { useParams } from 'next/navigation'

import {
  Box,
  Typography,
  Button,
  CircularProgress,
  Alert,
  Snackbar,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Paper,
  Chip,
  IconButton,
  Tooltip,
  TextField,
  InputAdornment,
  Select,
  MenuItem
} from '@mui/material'

import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import { useEnvironmentalTranslations } from '@/hooks/useEnvironmentalTranslations'
import { useSSRSafeDate } from '@/utils/dateFormat'
import { getCaseTypesPaged } from '@/services/operations-safety-services/environmental'
import type { CaseTypeDetailType } from '@/services/operations-safety-services/environmental'
import { deleteCaseTypeAction } from '@/server/actions/environmentalCaseTypeActions'
import CaseTypeModal from './CaseTypeModal'
import ExportButton from '@/components/shared/ExportButton'
import { caseTypeExportColumns } from '@/utils/exportColumns'

type Props = {
  initialData?: {
    items: CaseTypeDetailType[]
    totalCount: number
  }
}

const DEFAULT_PAGE_SIZE = 10

// ── Shared filter field sx ────────────────────────────────────────────────────
const makeFieldSx = (active: boolean) => ({
  '& .MuiOutlinedInput-root': {
    borderRadius: '12px',
    bgcolor: active ? 'primary.lighter' : 'transparent',
    '& fieldset': { borderColor: active ? 'primary.light' : 'divider', borderWidth: active ? '2px' : '1.5px' },
    '&:hover fieldset': { borderColor: 'primary.light' },
    '&.Mui-focused fieldset': { borderColor: 'primary.main', borderWidth: '2px' }
  },
  '& .MuiOutlinedInput-input': { fontSize: '0.875rem' }
})

const makeSelectSx = (active: boolean) => ({
  borderRadius: '12px',
  fontSize: '0.875rem',
  bgcolor: active ? 'primary.lighter' : 'transparent',
  '& .MuiOutlinedInput-notchedOutline': {
    borderColor: active ? 'primary.light' : 'divider',
    borderWidth: active ? '2px' : '1.5px'
  },
  '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'primary.light' },
  '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: 'primary.main', borderWidth: '2px' }
})

// ── Component ─────────────────────────────────────────────────────────────────
const CaseTypeListTable = ({ initialData }: Props) => {
  const { lang } = useParams()
  const t = useEnvironmentalTranslations()
  const tct = t?.caseTypes
  const tl = tct?.list
  const tc = t?.common

  // ── Data state ──
  const [data, setData] = useState<CaseTypeDetailType[]>(initialData?.items ?? [])
  const [totalRows, setTotalRows] = useState(initialData?.totalCount ?? 0)
  const [loading, setLoading] = useState(false)

  // ── Pagination + filter state ──
  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE)
  const [search, setSearch] = useState('')
  const [isActiveFilter, setIsActiveFilter] = useState('')

  // ── Modal + dialog state ──
  const [modalOpen, setModalOpen] = useState(false)
  const [selectedItem, setSelectedItem] = useState<CaseTypeDetailType | null>(null)

  const [deleteDialog, setDeleteDialog] = useState<{
    open: boolean
    item: CaseTypeDetailType | null
    deleting: boolean
  }>({
    open: false,
    item: null,
    deleting: false
  })

  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success'
  })

  const showSnackbar = (message: string, severity: 'success' | 'error') =>
    setSnackbar({ open: true, message, severity })

  // ── Hydration guard ──
  const hasHydratedRef = useRef(initialData !== undefined)
  const prevInitialDataRef = useRef(initialData)

  useEffect(() => {
    if (initialData && initialData !== prevInitialDataRef.current) {
      prevInitialDataRef.current = initialData
      setData(initialData.items ?? [])
      setTotalRows(initialData.totalCount ?? 0)
      hasHydratedRef.current = false
    }
  }, [initialData])

  // ── Fetch data ──
  const fetchData = async () => {
    setLoading(true)

    try {
      const params: Record<string, unknown> = { Page: page + 1, PageSize: pageSize }

      if (search) params.SearchTerm = search
      if (isActiveFilter !== '') params.isActive = isActiveFilter === 'true'

      const result = await getCaseTypesPaged(params as Parameters<typeof getCaseTypesPaged>[0])

      setData(result.items)
      setTotalRows(result.totalCount)
    } catch {
      showSnackbar(tl?.snackbar?.loadFailed ?? 'Failed to load case types', 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (hasHydratedRef.current) {
      hasHydratedRef.current = false
      
return
    }

    fetchData()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, pageSize, search, isActiveFilter])

  // ── Handlers ──
  const handleEdit = (item: CaseTypeDetailType) => {
    setSelectedItem(item)
    setModalOpen(true)
  }

  const handleDeleteConfirm = async () => {
    if (!deleteDialog.item) return
    setDeleteDialog(d => ({ ...d, deleting: true }))
    const result = await deleteCaseTypeAction(deleteDialog.item.id)

    setDeleteDialog({ open: false, item: null, deleting: false })

    if (result.success) {
      showSnackbar(tl?.delete?.success ?? 'Case type deleted successfully', 'success')
      fetchData()
    } else {
      showSnackbar(tl?.delete?.failed ?? 'Failed to delete case type', 'error')
    }
  }

  const handleModalSuccess = () => {
    showSnackbar(
      selectedItem
        ? (tl?.snackbar?.updated ?? 'Case type updated successfully')
        : (tl?.snackbar?.created ?? 'Case type created successfully'),
      'success'
    )
    fetchData()
  }

  const STATUS_OPTIONS = [
    { value: '', label: tl?.filter?.allStatuses ?? 'All Statuses' },
    { value: 'true', label: tc?.active ?? 'Active' },
    { value: 'false', label: tc?.inactive ?? 'Inactive' }
  ]

  const activeFilterCount = (search ? 1 : 0) + (isActiveFilter !== '' ? 1 : 0)
  const { formatDate } = useSSRSafeDate()

  return (
    <Box sx={{ p: { xs: 2, sm: 3 } }}>
      {/* ── Page header ── */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          mb: 3,
          flexWrap: 'wrap',
          gap: 2
        }}
      >
        <Box>
          <Typography variant='h5' fontWeight={700} color='text.primary'>
            {tl?.title ?? 'Case Types'}
          </Typography>
          <Typography variant='body2' color='text.secondary' sx={{ mt: 0.5 }}>
            {tl?.subtitle ?? 'Define the categories used to classify environmental cases'}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
          <PermissionGate permission={PERMISSIONS.ENVIRONMENTAL.TEMPLATES_MANAGE}>
            <Button
              variant='contained'
              startIcon={<i className='ri-add-line' />}
              onClick={() => {
                setSelectedItem(null)
                setModalOpen(true)
              }}
              sx={{
                borderRadius: '12px',
                background: 'linear-gradient(135deg, var(--mui-palette-primary-light), var(--mui-palette-primary-dark))',
                boxShadow: '0 4px 12px rgba(var(--mui-palette-primary-mainChannel) / 0.35)',
                '&:hover': { boxShadow: '0 6px 16px rgba(var(--mui-palette-primary-mainChannel) / 0.45)' }
              }}
            >
              {tl?.addNew ?? 'Add Case Type'}
            </Button>
          </PermissionGate>
          <ExportButton
            fetcher={() => getCaseTypesPaged({ Page: 1, PageSize: 10000 }).then(r => r.items)}
            columns={caseTypeExportColumns}
            filename="Case_Types"
            sheetName="Case Types"
            title="Case Types"
            langValue={lang as string}
            permission={PERMISSIONS.EXPORT.ANY}
          />
        </Box>
      </Box>

      {/* ── Filters ── */}
      <Box
        sx={{
          border: '1px solid',
          borderColor: 'divider',
          borderRadius: '16px',
          p: 2.5,
          mb: 3,
          bgcolor: 'background.paper'
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <i className='ri-filter-3-line' style={{ fontSize: 18, color: 'var(--mui-palette-primary-main)' }} />
            <Typography variant='subtitle2' fontWeight={600}>
              {tl?.filter?.label ?? 'Filters'}
            </Typography>
            {activeFilterCount > 0 && (
              <Chip
                label={activeFilterCount}
                size='small'
                color='primary'
                sx={{ height: 20, fontSize: '0.7rem', fontWeight: 700 }}
              />
            )}
          </Box>
          <Box sx={{ display: 'flex', gap: 1 }}>
            {activeFilterCount > 0 && (
              <Button
                size='small'
                variant='text'
                color='error'
                onClick={() => {
                  setSearch('')
                  setIsActiveFilter('')
                }}
                sx={{ fontSize: '0.75rem' }}
              >
                {tl?.filter?.clearAll ?? 'Clear all'}
              </Button>
            )}
            <Tooltip title={tc?.refresh ?? 'Refresh'}>
              <IconButton size='small' onClick={fetchData} disabled={loading}>
                <i className='ri-refresh-line' style={{ fontSize: 16 }} />
              </IconButton>
            </Tooltip>
          </Box>
        </Box>
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          <TextField
            size='small'
            placeholder={tl?.filter?.searchLabel ?? 'Search case types...'}
            value={search}
            onChange={e => {
              setSearch(e.target.value)
              setPage(0)
            }}
            sx={{ ...makeFieldSx(!!search), minWidth: 220, flex: 1 }}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position='start'>
                    <i
                      className='ri-search-line'
                      style={{ fontSize: 16, color: 'var(--mui-palette-text-secondary)' }}
                    />
                  </InputAdornment>
                )
              }
            }}
          />
          <Select
            size='small'
            value={isActiveFilter}
            onChange={e => {
              setIsActiveFilter(e.target.value)
              setPage(0)
            }}
            displayEmpty
            sx={{ ...makeSelectSx(!!isActiveFilter), minWidth: 150 }}
          >
            {STATUS_OPTIONS.map(opt => (
              <MenuItem key={opt.value} value={opt.value}>
                {opt.label}
              </MenuItem>
            ))}
          </Select>
        </Box>
      </Box>

      {/* ── Table ── */}
      <Paper
        elevation={0}
        sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '16px', overflow: 'hidden' }}
      >
        <TableContainer>
          <Table size='small'>
            <TableHead>
              <TableRow sx={{ bgcolor: 'action.hover' }}>
                <TableCell sx={{ fontWeight: 700, fontSize: '0.8rem', py: 1.5 }}>
                  {tl?.columns?.name ?? 'Name'}
                </TableCell>
                <TableCell sx={{ fontWeight: 700, fontSize: '0.8rem', py: 1.5 }} align='center'>
                  {tl?.columns?.status ?? 'Status'}
                </TableCell>
                <TableCell sx={{ fontWeight: 700, fontSize: '0.8rem', py: 1.5 }}>
                  {tl?.columns?.createdAt ?? 'Created At'}
                </TableCell>
                <TableCell sx={{ fontWeight: 700, fontSize: '0.8rem', py: 1.5 }} align='right'>
                  {tl?.columns?.actions ?? 'Actions'}
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading && data.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} align='center' sx={{ py: 6 }}>
                    <CircularProgress size={32} />
                  </TableCell>
                </TableRow>
              ) : data.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} align='center' sx={{ py: 6 }}>
                    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
                      <i
                        className='ri-price-tag-3-line'
                        style={{ fontSize: 40, color: 'var(--mui-palette-text-disabled)' }}
                      />
                      <Typography variant='body2' color='text.secondary' fontWeight={600}>
                        {tl?.noItems ?? 'No case types found'}
                      </Typography>
                      <Typography variant='caption' color='text.disabled'>
                        {tl?.noItemsHint ?? 'Start by creating your first case type'}
                      </Typography>
                    </Box>
                  </TableCell>
                </TableRow>
              ) : (
                data.map(row => (
                  <TableRow
                    key={row.id}
                    hover
                    sx={{
                      opacity: loading ? 0.6 : 1,
                      transition: 'opacity 0.2s',
                      '&:last-child td': { borderBottom: 0 }
                    }}
                  >
                    <TableCell sx={{ py: 1.5 }}>
                      <Box>
                        <Typography variant='body2' fontWeight={600} color='text.primary'>
                          {row.name}
                        </Typography>
                        <Typography variant='caption' color='text.secondary'>
                          {row.nameAr}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell sx={{ py: 1.5 }} align='center'>
                      <Chip
                        label={row.isActive ? (tc?.active ?? 'Active') : (tc?.inactive ?? 'Inactive')}
                        size='small'
                        color={row.isActive ? 'success' : 'default'}
                        sx={{ fontWeight: 600, fontSize: '0.72rem' }}
                      />
                    </TableCell>
                    <TableCell sx={{ py: 1.5 }}>
                      <Typography variant='caption' color='text.secondary'>
                        {formatDate(new Date(row.createdAt), 'en-US', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric'
                        })}
                      </Typography>
                    </TableCell>
                    <TableCell sx={{ py: 1.5 }} align='right'>
                      <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'flex-end' }}>
                        <PermissionGate permission={PERMISSIONS.ENVIRONMENTAL.TEMPLATES_MANAGE}>
                          <Tooltip title={tc?.edit ?? 'Edit'}>
                            <IconButton size='small' color='primary' onClick={() => handleEdit(row)}>
                              <i className='ri-edit-line' style={{ fontSize: 16 }} />
                            </IconButton>
                          </Tooltip>
                        </PermissionGate>
                        <PermissionGate permission={PERMISSIONS.ENVIRONMENTAL.TEMPLATES_MANAGE}>
                          <Tooltip title={tc?.delete ?? 'Delete'}>
                            <IconButton
                              size='small'
                              color='error'
                              onClick={() => setDeleteDialog({ open: true, item: row, deleting: false })}
                            >
                              <i className='ri-delete-bin-line' style={{ fontSize: 16 }} />
                            </IconButton>
                          </Tooltip>
                        </PermissionGate>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          component='div'
          count={totalRows}
          page={page}
          rowsPerPage={pageSize}
          onPageChange={(_, p) => setPage(p)}
          onRowsPerPageChange={e => {
            setPageSize(parseInt(e.target.value, 10))
            setPage(0)
          }}
          rowsPerPageOptions={[10, 25, 50]}
          labelRowsPerPage={tc?.rowsPerPage ?? 'Rows per page'}
          labelDisplayedRows={({ from, to, count }) => `${from}-${to} ${tc?.of ?? 'of'} ${count}`}
          sx={{ borderTop: '1px solid', borderColor: 'divider' }}
        />
      </Paper>

      {/* ── Create / Edit modal ── */}
      <CaseTypeModal
        open={modalOpen}
        item={selectedItem}
        onClose={() => {
          setModalOpen(false)
          setSelectedItem(null)
        }}
        onSuccess={handleModalSuccess}
      />

      {/* ── Delete confirmation dialog ── */}
      <Dialog
        open={deleteDialog.open}
        onClose={() => !deleteDialog.deleting && setDeleteDialog({ open: false, item: null, deleting: false })}
        maxWidth='xs'
        fullWidth
        slotProps={{ paper: { sx: { borderRadius: '16px' } } }}
      >
        <DialogTitle sx={{ fontWeight: 700 }}>{tl?.delete?.title ?? 'Delete Case Type'}</DialogTitle>
        <DialogContent>
          <DialogContentText>
            {tl?.delete?.message ??
              'Are you sure you want to delete this case type? Templates linked to it may be affected.'}
          </DialogContentText>
          {deleteDialog.item && (
            <Box
              sx={{
                mt: 2,
                p: 1.5,
                borderRadius: '10px',
                bgcolor: 'warning.lighter',
                border: '1px solid',
                borderColor: 'warning.light'
              }}
            >
              <Typography variant='body2' color='warning.dark' fontWeight={600}>
                ⚠ {deleteDialog.item.name}
              </Typography>
              <Typography variant='caption' color='text.secondary'>
                {deleteDialog.item.nameAr}
              </Typography>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2, gap: 1 }}>
          <Button
            variant='outlined'
            onClick={() => setDeleteDialog({ open: false, item: null, deleting: false })}
            disabled={deleteDialog.deleting}
            sx={{ borderRadius: '10px' }}
          >
            {tc?.cancel ?? 'Cancel'}
          </Button>
          <Button
            variant='contained'
            color='error'
            onClick={handleDeleteConfirm}
            disabled={deleteDialog.deleting}
            startIcon={deleteDialog.deleting ? <CircularProgress size={14} color='inherit' /> : undefined}
            sx={{ borderRadius: '10px' }}
          >
            {deleteDialog.deleting ? (tc?.deleting ?? 'Deleting...') : (tc?.delete ?? 'Delete')}
          </Button>
        </DialogActions>
      </Dialog>

      {/* ── Snackbar ── */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar(s => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          severity={snackbar.severity}
          onClose={() => setSnackbar(s => ({ ...s, open: false }))}
          sx={{ borderRadius: '12px' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  )
}

export default CaseTypeListTable
