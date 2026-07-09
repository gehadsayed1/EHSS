'use client'

/**
 * EnvTemplatesListTable — container for the Environmental Templates admin page.
 * Translations: useEnvironmentalTranslations → t.templates.list / t.common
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
  Tooltip
} from '@mui/material'

import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import { useEnvironmentalTranslations } from '@/hooks/useEnvironmentalTranslations'
import { getTemplatesPaged, getCaseTypes } from '@/services/operations-safety-services/environmental'
import type { EnvironmentalTemplateListItemDTO, CaseTypeDTO } from '@/services/operations-safety-services/environmental'
import { deleteTemplateAction } from '@/server/actions/environmentalTemplateActions'
import EnvTemplatesTable from './EnvTemplatesTable'
import EnvTemplatesFilters from './EnvTemplatesFilters'
import AddEnvTemplateModal from './AddEnvTemplateModal'
import ExportButton from '@/components/shared/ExportButton'
import { envTemplateExportColumns } from '@/utils/exportColumns'

type Props = {
  initialData?: {
    items: EnvironmentalTemplateListItemDTO[]
    totalCount: number
    page: number
    pageSize: number
    totalPages: number
    hasPreviousPage: boolean
    hasNextPage: boolean
  }
}

const DEFAULT_PAGE_SIZE = 10

const EnvTemplatesListTable = ({ initialData }: Props) => {
  const { lang } = useParams()
  const langValue = (Array.isArray(lang) ? lang[0] : lang) || 'ar'
  const t = useEnvironmentalTranslations()
  const tl = t?.templates?.list
  const tc = t?.common

  // ── Data state ──
  const [data, setData] = useState<EnvironmentalTemplateListItemDTO[]>(initialData?.items ?? [])
  const [totalRows, setTotalRows] = useState(initialData?.totalCount ?? 0)
  const [loading, setLoading] = useState(false)
  const [caseTypes, setCaseTypes] = useState<CaseTypeDTO[]>([])

  // ── Pagination + filter state ──
  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE)
  const [search, setSearch] = useState('')
  const [filters, setFilters] = useState({ isActive: '', caseTypeId: '' })

  // ── Modal + dialog state ──
  const [createOpen, setCreateOpen] = useState(false)
  const [selectedItem, setSelectedItem] = useState<EnvironmentalTemplateListItemDTO | null>(null)

  const [deleteDialog, setDeleteDialog] = useState<{
    open: boolean
    item: EnvironmentalTemplateListItemDTO | null
    deleting: boolean
  }>({ open: false, item: null, deleting: false })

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

  // ── Load case types once ──
  useEffect(() => {
    getCaseTypes()
      .then(setCaseTypes)
      .catch(() => setCaseTypes([]))
  }, [])

  // ── Fetch data ──
  const fetchData = async () => {
    setLoading(true)

    try {
      const params: Record<string, unknown> = { Page: page + 1, PageSize: pageSize }

      if (search) params.SearchTerm = search
      if (filters.isActive !== '') params.isActive = filters.isActive === 'true'
      if (filters.caseTypeId) params.caseTypeId = filters.caseTypeId

      const result = await getTemplatesPaged(params as Parameters<typeof getTemplatesPaged>[0])

      setData(result.items)
      setTotalRows(result.totalCount)
    } catch {
      showSnackbar(tl?.snackbar?.loadFailed ?? 'Failed to load templates', 'error')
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
  }, [page, pageSize, search, filters])

  // ── Handlers ──
  const handleEdit = (item: EnvironmentalTemplateListItemDTO) => {
    setSelectedItem(item)
    setCreateOpen(true)
  }

  const handleDeleteConfirm = async () => {
    if (!deleteDialog.item) return
    setDeleteDialog(d => ({ ...d, deleting: true }))
    const result = await deleteTemplateAction(deleteDialog.item.id)

    setDeleteDialog({ open: false, item: null, deleting: false })

    if (result.success) {
      showSnackbar(tl?.delete?.success ?? 'Template deleted successfully', 'success')
      fetchData()
    } else {
      showSnackbar(tl?.delete?.failed ?? 'Failed to delete template', 'error')
    }
  }

  const handleModalSuccess = () => {
    showSnackbar(
      selectedItem
        ? (tl?.snackbar?.updated ?? 'Template updated successfully')
        : (tl?.snackbar?.created ?? 'Template created successfully'),
      'success'
    )
    fetchData()
  }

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
            {tl?.title ?? 'Environmental Templates'}
          </Typography>
          <Typography variant='body2' color='text.secondary' sx={{ mt: 0.5 }}>
            {tl?.subtitle ?? 'Manage case generation blueprints'}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
          {/* Admin shortcut: Case Types */}
          <Tooltip title={t?.caseTypes?.page?.title ?? 'Case Types'}>
            <Button
              component='a'
              href={`/${langValue}/environmental/case-types`}
              variant='outlined'
              color='inherit'
              size='small'
              startIcon={<i className='ri-price-tag-3-line' />}
              sx={{
                textTransform: 'none',
                fontWeight: 600,
                borderRadius: '10px',
                height: 36,
                px: 2,
                borderColor: 'divider',
                color: 'text.secondary',
                '&:hover': { borderColor: 'primary.main', color: 'primary.main', bgcolor: 'primary.lighter' }
              }}
            >
              {t?.caseTypes?.page?.title ?? 'Case Types'}
            </Button>
          </Tooltip>

          {/* Admin shortcut: Cases */}
          <Tooltip title={t?.list?.title ?? 'Environmental Cases'}>
            <Button
              component='a'
              href={`/${langValue}/operations-safety/environmental-cases`}
              variant='outlined'
              color='inherit'
              size='small'
              startIcon={<i className='ri-leaf-line' />}
              sx={{
                textTransform: 'none',
                fontWeight: 600,
                borderRadius: '10px',
                height: 36,
                px: 2,
                borderColor: 'divider',
                color: 'text.secondary',
                '&:hover': { borderColor: 'primary.main', color: 'primary.main', bgcolor: 'primary.lighter' }
              }}
            >
              {t?.list?.title ?? 'Cases'}
            </Button>
          </Tooltip>

          {/* Add Template */}
          <PermissionGate permission={PERMISSIONS.ENVIRONMENTAL.TEMPLATES_MANAGE}>
            <Button
              variant='contained'
              startIcon={<i className='ri-add-line' />}
              onClick={() => {
                setSelectedItem(null)
                setCreateOpen(true)
              }}
              sx={{
                borderRadius: '12px',
                background: 'linear-gradient(135deg, var(--mui-palette-success-light), var(--mui-palette-success-dark))',
                boxShadow: '0 4px 12px rgba(var(--mui-palette-success-mainChannel) / 0.35)',
                '&:hover': { boxShadow: '0 6px 16px rgba(var(--mui-palette-success-mainChannel) / 0.45)' }
              }}
            >
            {tl?.addNew ?? 'Add Template'}
          </Button>
          </PermissionGate>
          <ExportButton
            fetcher={() => getTemplatesPaged({ Page: 1, PageSize: 10000 }).then(r => r.items)}
            columns={envTemplateExportColumns}
            filename="Environmental_Templates"
            sheetName="Templates"
            title="Environmental Templates"
            langValue={langValue}
            permission={PERMISSIONS.EXPORT.ANY}
          />
        </Box>
      </Box>

      {/* ── Filters ── */}
      <EnvTemplatesFilters
        search={search}
        filters={filters}
        loading={loading}
        caseTypes={caseTypes}
        onSearchChange={v => {
          setSearch(v)
          setPage(0)
        }}
        onFiltersChange={f => {
          setFilters(f)
          setPage(0)
        }}
        onRefresh={fetchData}
      />

      {/* ── Table ── */}
      <EnvTemplatesTable
        data={data}
        totalRows={totalRows}
        page={page}
        pageSize={pageSize}
        loading={loading}
        onPageChange={p => setPage(p)}
        onPageSizeChange={s => {
          setPageSize(s)
          setPage(0)
        }}
        onEdit={handleEdit}
        onDelete={item => setDeleteDialog({ open: true, item, deleting: false })}
      />

      {/* ── Create / Edit modal ── */}
      <AddEnvTemplateModal
        open={createOpen}
        item={selectedItem}
        caseTypes={caseTypes}
        onClose={() => {
          setCreateOpen(false)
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
        <DialogTitle sx={{ fontWeight: 700 }}>{tl?.delete?.title ?? 'Delete Template'}</DialogTitle>
        <DialogContent>
          <DialogContentText>
            {tl?.delete?.message ??
              'Are you sure you want to delete this template? Existing cases will not be affected.'}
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
                {deleteDialog.item.requirements?.length ?? 0} {tl?.columns?.requirements ?? 'requirements'} ·{' '}
                {deleteDialog.item.caseTypeName}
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

export default EnvTemplatesListTable
