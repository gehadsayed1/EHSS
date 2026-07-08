'use client'

import { useState, useCallback, useRef } from 'react'

import { useRouter , useParams } from 'next/navigation'

import {
  Box,
  Typography,
  Button,
  Card,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Divider,
  TablePagination,
  IconButton,
  Tooltip,
  Chip,
  Alert,
  Snackbar,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress
} from '@mui/material'

import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import type { ChecklistDTO, PagedResult } from '@/types/equipment'
import { deleteChecklistAction } from '@/server/actions/equipmentActions'
import { useEquipmentTranslations } from '@/hooks/useEquipmentTranslations'
import ChecklistModal from './ChecklistModal'
import { DEFAULT_PAGE_SIZE } from '@/lib/pagination'
import ExportButton from '@/components/shared/ExportButton'
import { checklistExportColumns } from '@/utils/exportColumns'
import axiosInstance from '@/libs/axios'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'

type Props = {
  initialChecklists: PagedResult<ChecklistDTO> | undefined
}

const ChecklistListTable = ({ initialChecklists }: Props) => {
  const router = useRouter()
  const { lang } = useParams()
  const langValue = (Array.isArray(lang) ? lang[0] : lang) || 'en'
  const isAr = langValue === 'ar'
  const t = useEquipmentTranslations()

  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE)
  const [modalOpen, setModalOpen] = useState(false)
  const [editTarget, setEditTarget] = useState<ChecklistDTO | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<ChecklistDTO | null>(null)
  const [deleting, setDeleting] = useState(false)

  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success'
  })

  const routerRef = useRef(router)

  routerRef.current = router

  const showSnackbar = useCallback((message: string, severity: 'success' | 'error') => {
    setSnackbar({ open: true, message, severity })
  }, [])

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)

    try {
      const result = await deleteChecklistAction(deleteTarget.id)

      if (result.success) {
        showSnackbar(t?.checklists?.list?.delete?.success ?? 'Checklist deleted', 'success')
        routerRef.current.refresh()
      } else {
        showSnackbar(result.error ?? t?.checklists?.list?.delete?.failed ?? 'Delete failed', 'error')
      }
    } catch {
      showSnackbar(t?.common?.unexpectedError ?? 'Unexpected error', 'error')
    } finally {
      setDeleting(false)
      setDeleteTarget(null)
    }
  }

  const data = initialChecklists?.items ?? []
  const totalCount = initialChecklists?.totalCount ?? 0

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant='h5' fontWeight={700}>
            {t?.checklists?.page?.title ?? 'Inspection Checklists'}
          </Typography>
          <Typography variant='body2' color='text.secondary'>
            {t?.checklists?.page?.subtitle ?? 'Manage inspection checklist templates'}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
          <ExportButton
            fetcher={async () => {
              const resp = await axiosInstance.get(ENDPOINT_PATHS.equipment.checklists.listPaged, { params: { Page: 1, PageSize: 10000 } })
              return (resp.data as PagedResult<ChecklistDTO>).items || []
            }}
            columns={checklistExportColumns}
            filename='equipment-checklists'
            sheetName='Checklists'
            langValue={langValue}
            permission={PERMISSIONS.EXPORT.ANY}
          />
          {/* Admin shortcut: Equipment */}
          <Tooltip title={t?.list?.title ?? 'Equipment'}>
            <Button
              component='a'
              href={`/${langValue}/operations-safety/equipment`}
              variant='outlined'
              color='inherit'
              size='small'
              startIcon={<i className='ri-tools-line' />}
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
              {t?.list?.title ?? 'Equipment'}
            </Button>
          </Tooltip>

          {/* Admin shortcut: Types */}
          <Tooltip title={t?.types?.page?.title ?? 'Equipment Types'}>
            <Button
              component='a'
              href={`/${langValue}/operations-safety/equipment/types`}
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
              {t?.types?.page?.title ?? 'Types'}
            </Button>
          </Tooltip>

          {/* Add Checklist */}
          <PermissionGate permission={PERMISSIONS.EQUIPMENT.TYPES_MANAGE}>
            <Button
              variant='contained'
              startIcon={<i className='ri-add-line' />}
              onClick={() => {
                setEditTarget(null)
                setModalOpen(true)
              }}
              sx={{ borderRadius: '10px', textTransform: 'none', fontWeight: 600 }}
            >
              {t?.checklists?.list?.addNew ?? 'Add Checklist'}
            </Button>
          </PermissionGate>
        </Box>
      </Box>

      {/* Table */}
      <Card
        elevation={0}
        sx={{ border: '1px solid', borderColor: 'divider', overflow: 'hidden', borderRadius: '14px' }}
      >
        <TableContainer component={Paper} elevation={0}>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: 'customColors.tableHeaderBg' }}>
                {[
                  t?.checklists?.list?.columns?.name ?? 'Name',
                  t?.checklists?.list?.columns?.equipmentType ?? 'Equipment Type',
                  t?.checklists?.list?.columns?.itemsCount ?? 'Items',
                  t?.checklists?.list?.columns?.status ?? 'Status',
                  t?.checklists?.list?.columns?.actions ?? 'Actions'
                ].map((col, idx) => (
                  <TableCell
                    key={`${col}-${idx}`}
                    align={idx === 4 ? 'right' : undefined}
                    sx={{
                      fontWeight: 700,
                      fontSize: '0.72rem',
                      textTransform: 'uppercase',
                      letterSpacing: 0.7,
                      color: 'text.secondary',
                      py: 1.5,
                      px: 2
                    }}
                  >
                    {col}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {data.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5}>
                    <Box sx={{ textAlign: 'center', py: 6 }}>
                      <i className='ri-list-check-2' style={{ fontSize: 40, opacity: 0.2 }} />
                      <Typography variant='body2' color='text.secondary' sx={{ mt: 1 }}>
                        {t?.checklists?.list?.noItems ?? 'No checklists yet'}
                      </Typography>
                    </Box>
                  </TableCell>
                </TableRow>
              ) : (
                data.map(checklist => (
                  <TableRow key={checklist.id} hover sx={{ '&:last-child td': { border: 0 } }}>
                    <TableCell sx={{ py: 2, px: 2 }}>
                      <Typography variant='body2' fontWeight={600}>
                        {isAr ? checklist.nameAr : checklist.name}
                      </Typography>
                      {checklist.description && (
                        <Typography variant='caption' color='text.secondary'>
                          {isAr ? (checklist.descriptionAr ?? checklist.description) : checklist.description}
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell sx={{ py: 2, px: 2 }}>
                      <Typography variant='body2'>{checklist.equipmentTypeName ?? '—'}</Typography>
                    </TableCell>
                    <TableCell sx={{ py: 2, px: 2 }}>
                      <Chip
                        size='small'
                        label={checklist.items.length}
                        color='primary'
                        variant='outlined'
                        sx={{ height: 20, fontSize: '0.7rem', fontWeight: 700 }}
                      />
                    </TableCell>
                    <TableCell sx={{ py: 2, px: 2 }}>
                      <Chip
                        size='small'
                        label={
                          checklist.isActive !== false
                            ? (t?.common?.active ?? 'Active')
                            : (t?.common?.inactive ?? 'Inactive')
                        }
                        color={checklist.isActive !== false ? 'success' : 'default'}
                        sx={{ height: 20, fontSize: '0.7rem', fontWeight: 700 }}
                      />
                    </TableCell>
                    <TableCell sx={{ py: 2, px: 2 }} align='right'>
                      <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'flex-end' }}>
                        <PermissionGate permission={PERMISSIONS.EQUIPMENT.TYPES_MANAGE}>
                          <Tooltip title={t?.common?.edit ?? 'Edit'} arrow>
                            <IconButton
                              size='small'
                              sx={{ color: 'warning.main' }}
                              onClick={() => {
                                setEditTarget(checklist)
                                setModalOpen(true)
                              }}
                            >
                              <i className='ri-edit-line' style={{ fontSize: 16 }} />
                            </IconButton>
                          </Tooltip>
                        </PermissionGate>
                        <PermissionGate permission={PERMISSIONS.EQUIPMENT.TYPES_MANAGE}>
                          <Tooltip title={t?.common?.delete ?? 'Delete'} arrow>
                            <IconButton
                              size='small'
                              sx={{ color: 'error.main' }}
                              onClick={() => setDeleteTarget(checklist)}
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
        <Divider />
        <TablePagination
          component='div'
          count={totalCount}
          page={page}
          onPageChange={(_, p) => setPage(p)}
          rowsPerPage={pageSize}
          onRowsPerPageChange={e => {
            setPageSize(Number(e.target.value))
            setPage(0)
          }}
          rowsPerPageOptions={[5, 10, 25]}
          labelRowsPerPage={t?.common?.rowsPerPage ?? 'Rows per page:'}
          labelDisplayedRows={({ from, to, count }) => `${from}-${to} ${t?.common?.of ?? 'of'} ${count}`}
          sx={{ borderTop: 0 }}
        />
      </Card>

      {/* Modal */}
      <ChecklistModal
        open={modalOpen}
        editTarget={editTarget}
        onClose={() => {
          setModalOpen(false)
          setEditTarget(null)
        }}
        onSuccess={msg => {
          showSnackbar(msg, 'success')
          routerRef.current.refresh()
        }}
      />

      {/* Delete dialog */}
      <Dialog open={!!deleteTarget} onClose={() => !deleting && setDeleteTarget(null)} maxWidth='xs' fullWidth>
        <DialogTitle fontWeight={700}>{t?.checklists?.list?.delete?.title ?? 'Delete Checklist'}</DialogTitle>
        <DialogContent>
          <Typography variant='body2' color='text.secondary'>
            {t?.checklists?.list?.delete?.message ?? `Are you sure you want to delete "${deleteTarget?.name}"?`}
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 2, gap: 1 }}>
          <Button onClick={() => setDeleteTarget(null)} disabled={deleting} color='inherit'>
            {t?.common?.cancel ?? 'Cancel'}
          </Button>
          <Button
            onClick={handleDelete}
            variant='contained'
            color='error'
            disabled={deleting}
            startIcon={deleting ? <CircularProgress size={16} color='inherit' /> : undefined}
          >
            {deleting ? (t?.common?.deleting ?? 'Deleting...') : (t?.common?.delete ?? 'Delete')}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={5000}
        onClose={() => setSnackbar(s => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert
          onClose={() => setSnackbar(s => ({ ...s, open: false }))}
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  )
}

export default ChecklistListTable
