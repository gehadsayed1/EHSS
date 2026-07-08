'use client'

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

import { useConfinedSpaceTranslations } from '@/hooks/useConfinedSpaceTranslations'
import { getTemplatesPaged } from '@/services/operations-safety-services/confinedSpace'
import type { ConfinedSpaceTemplateListItemDTO } from '@/services/operations-safety-services/confinedSpace'
import { deleteConfinedSpaceTemplateAction } from '@/server/actions/confinedSpaceTemplateActions'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import ConfinedSpaceTemplateTable from './ConfinedSpaceTemplateTable'
import ConfinedSpaceTemplateFilters from './ConfinedSpaceTemplateFilters'
import ConfinedSpaceAddTemplateModal from './ConfinedSpaceAddTemplateModal'
import ViewTemplateDialog from './ViewTemplateDialog'
import ExportButton from '@/components/shared/ExportButton'
import { confinedTemplateExportColumns } from '@/utils/exportColumns'

type Props = {
  initialData?: {
    items: ConfinedSpaceTemplateListItemDTO[]
    totalCount: number
    page: number
    pageSize: number
    totalPages: number
    hasPreviousPage: boolean
    hasNextPage: boolean
  }
}

const DEFAULT_PAGE_SIZE = 10

const ConfinedSpaceTemplateListTable = ({ initialData }: Props) => {
  const { lang } = useParams()
  const langValue = (Array.isArray(lang) ? lang[0] : lang) || 'ar'
  const t = useConfinedSpaceTranslations()
  const tl = t?.templates?.list
  const tc = t?.common

  const [data, setData] = useState<ConfinedSpaceTemplateListItemDTO[]>(initialData?.items ?? [])
  const [totalRows, setTotalRows] = useState(initialData?.totalCount ?? 0)
  const [loading, setLoading] = useState(false)

  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE)
  const [search, setSearch] = useState('')

  const [createOpen, setCreateOpen] = useState(false)
  const [selectedItem, setSelectedItem] = useState<ConfinedSpaceTemplateListItemDTO | null>(null)
  const [viewItem, setViewItem] = useState<ConfinedSpaceTemplateListItemDTO | null>(null)
  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; item: ConfinedSpaceTemplateListItemDTO | null; deleting: boolean }>({ open: false, item: null, deleting: false })
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({ open: false, message: '', severity: 'success' })

  const showSnackbar = (message: string, severity: 'success' | 'error') => setSnackbar({ open: true, message, severity })

  const hasHydratedRef = useRef(initialData !== undefined)

  const fetchData = async () => {
    setLoading(true)

    try {
      const params: Record<string, unknown> = { Page: page + 1, PageSize: pageSize }

      if (search) params.SearchTerm = search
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
    if (hasHydratedRef.current) { hasHydratedRef.current = false; 

return }

    fetchData()
  }, [page, pageSize, search])

  const handleEdit = (item: ConfinedSpaceTemplateListItemDTO) => { setSelectedItem(item); setCreateOpen(true) }

  const handleDeleteConfirm = async () => {
    if (!deleteDialog.item) return
    setDeleteDialog(d => ({ ...d, deleting: true }))
    const result = await deleteConfinedSpaceTemplateAction(deleteDialog.item.id)

    setDeleteDialog({ open: false, item: null, deleting: false })

    if (result.success) { showSnackbar(tl?.delete?.success ?? 'Template deleted', 'success'); fetchData() }
    else { showSnackbar(tl?.delete?.failed ?? 'Delete failed', 'error') }
  }

  const handleModalSuccess = () => {
    showSnackbar(selectedItem ? (tl?.snackbar?.updated ?? 'Updated') : (tl?.snackbar?.created ?? 'Created'), 'success')
    fetchData()
  }

  return (
    <Box sx={{ p: { xs: 2, sm: 3 } }}>
      <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant='h5' fontWeight={700} color='text.primary'>{tl?.title ?? 'Confined Space Templates'}</Typography>
          <Typography variant='body2' color='text.secondary' sx={{ mt: 0.5 }}>{tl?.subtitle ?? 'Manage confined space entry templates'}</Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
          <Tooltip title={t?.list?.title ?? 'Confined Spaces'}>
            <Button component='a' href={`/${langValue}/operations-safety/confined-spaces`} variant='outlined' color='inherit' size='small'
              startIcon={<i className='ri-door-open-line' />}
              sx={{ textTransform: 'none', fontWeight: 600, borderRadius: '10px', height: 36, px: 2, borderColor: 'divider', color: 'text.secondary', '&:hover': { borderColor: 'warning.main', color: 'warning.main', bgcolor: 'warning.lighter' } }}>
              {t?.list?.title ?? 'Permits'}
            </Button>
          </Tooltip>
          <PermissionGate permission={PERMISSIONS.CONFINED_SPACES.TEMPLATES_MANAGE}>
            <Button variant='contained' startIcon={<i className='ri-add-line' />} onClick={() => { setSelectedItem(null); setCreateOpen(true) }}
              sx={{ borderRadius: '12px', background: 'linear-gradient(135deg, var(--mui-palette-warning-light), var(--mui-palette-warning-dark))', boxShadow: '0 4px 12px rgba(var(--mui-palette-warning-mainChannel) / 0.35)', '&:hover': { boxShadow: '0 6px 16px rgba(var(--mui-palette-warning-mainChannel) / 0.45)' } }}>
              {tl?.addNew ?? 'Add Template'}
            </Button>
          </PermissionGate>
          <ExportButton
            fetcher={() => getTemplatesPaged({ Page: 1, PageSize: 10000 }).then(r => r.items)}
            columns={confinedTemplateExportColumns}
            filename="Confined_Space_Templates"
            sheetName="Templates"
            title="Confined Space Templates"
            langValue={langValue}
            permission={PERMISSIONS.EXPORT.ANY}
          />
        </Box>
      </Box>

      <ConfinedSpaceTemplateFilters search={search} loading={loading} onSearchChange={v => { setSearch(v); setPage(0) }} onRefresh={fetchData} />

      <ConfinedSpaceTemplateTable data={data} totalRows={totalRows} page={page} pageSize={pageSize} loading={loading}
        onPageChange={p => setPage(p)} onPageSizeChange={s => { setPageSize(s); setPage(0) }}
        onView={item => setViewItem(item)} onEdit={handleEdit} onDelete={item => setDeleteDialog({ open: true, item, deleting: false })} />

      <ConfinedSpaceAddTemplateModal open={createOpen} item={selectedItem} onClose={() => { setCreateOpen(false); setSelectedItem(null) }} onSuccess={handleModalSuccess} />

      <ViewTemplateDialog open={!!viewItem} item={viewItem} onClose={() => setViewItem(null)} />

      <Dialog open={deleteDialog.open} onClose={() => !deleteDialog.deleting && setDeleteDialog({ open: false, item: null, deleting: false })} maxWidth='xs' fullWidth
        slotProps={{ paper: { sx: { borderRadius: '16px' } } }}>
        <DialogTitle sx={{ fontWeight: 700 }}>{tl?.delete?.title ?? 'Delete Template'}</DialogTitle>
        <DialogContent>
          <DialogContentText>{tl?.delete?.message ?? 'Are you sure?'}</DialogContentText>
          {deleteDialog.item && (
            <Box sx={{ mt: 2, p: 1.5, borderRadius: '10px', bgcolor: 'warning.lighter', border: '1px solid', borderColor: 'warning.light' }}>
              <Typography variant='body2' color='warning.dark' fontWeight={600}>⚠ {deleteDialog.item.name}</Typography>
              <Typography variant='caption' color='text.secondary'>{deleteDialog.item.hazards.length} hazards · {deleteDialog.item.entryConditions.length} conditions</Typography>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2, gap: 1 }}>
          <Button variant='outlined' onClick={() => setDeleteDialog({ open: false, item: null, deleting: false })} disabled={deleteDialog.deleting} sx={{ borderRadius: '10px' }}>{tc?.cancel ?? 'Cancel'}</Button>
          <Button variant='contained' color='error' onClick={handleDeleteConfirm} disabled={deleteDialog.deleting} startIcon={deleteDialog.deleting ? <CircularProgress size={14} color='inherit' /> : undefined} sx={{ borderRadius: '10px' }}>
            {deleteDialog.deleting ? (tc?.deleting ?? 'Deleting...') : (tc?.delete ?? 'Delete')}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={snackbar.open} autoHideDuration={4000} onClose={() => setSnackbar(s => ({ ...s, open: false }))} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
        <Alert severity={snackbar.severity} onClose={() => setSnackbar(s => ({ ...s, open: false }))} sx={{ borderRadius: '12px' }}>{snackbar.message}</Alert>
      </Snackbar>
    </Box>
  )
}

export default ConfinedSpaceTemplateListTable
