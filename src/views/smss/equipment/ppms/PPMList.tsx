'use client'

import { useState, useCallback, useRef } from 'react'

import { useRouter, useParams } from 'next/navigation'

import {
  Box,
  Typography,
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
  Chip,
  Button,
  Alert,
  Snackbar
} from '@mui/material'

import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import type { PPMDTO, PagedResult, EquipmentTypeDTO } from '@/types/equipment'
import { useEquipmentTranslations } from '@/hooks/useEquipmentTranslations'
import CompletePPMDialog from '@/views/smss/module2/equipment/detail/CompletePPMDialog'
import { DEFAULT_PAGE_SIZE } from '@/lib/pagination'
import ExportButton from '@/components/shared/ExportButton'
import { ppmExportColumns } from '@/utils/exportColumns'
import axiosInstance from '@/libs/axios'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'

type Props = {
  initialPpms: PagedResult<PPMDTO> | undefined
  ssrTypes: EquipmentTypeDTO[]
}

const PPMList = ({ initialPpms }: Props) => {
  const router = useRouter()
  const { lang } = useParams()
  const isAr = (Array.isArray(lang) ? lang[0] : lang) === 'ar'
  const t = useEquipmentTranslations()

  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE)
  const [completePpmTarget, setCompletePpmTarget] = useState<PPMDTO | null>(null)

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

  const data = initialPpms?.items ?? []
  const totalCount = initialPpms?.totalCount ?? 0

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return '—'
    
return new Date(dateStr).toLocaleDateString(isAr ? 'ar-EG' : 'en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  const isOverdue = (ppm: PPMDTO) => !ppm.isCompleted && new Date(ppm.scheduledDate) < new Date()

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <Box>
          <Typography variant='h5' fontWeight={700}>
            {t?.ppms?.page?.title ?? 'Preventive Maintenance (PPMs)'}
          </Typography>
          <Typography variant='body2' color='text.secondary'>
            {t?.ppms?.page?.subtitle ?? 'Track and manage all maintenance schedules'}
          </Typography>
        </Box>
        <ExportButton
          fetcher={async () => {
            const resp = await axiosInstance.get(ENDPOINT_PATHS.equipment.ppms.listPaged, { params: { Page: 1, PageSize: 10000 } })
            return (resp.data as PagedResult<PPMDTO>).items || []
          }}
          columns={ppmExportColumns}
          filename='ppm'
          sheetName='PPMs'
          langValue={isAr ? 'ar' : 'en'}
          permission={PERMISSIONS.EXPORT.ANY}
        />
      </Box>

      <Card
        elevation={0}
        sx={{ border: '1px solid', borderColor: 'divider', overflow: 'hidden', borderRadius: '14px' }}
      >
        <TableContainer component={Paper} elevation={0}>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: 'customColors.tableHeaderBg' }}>
                {[
                  t?.ppms?.list?.columns?.ppmNumber ?? 'Number',
                  t?.ppms?.list?.columns?.equipment ?? 'Equipment',
                  t?.ppms?.list?.columns?.type ?? 'Type',
                  t?.ppms?.list?.columns?.scheduledDate ?? 'Scheduled',
                  t?.ppms?.list?.columns?.completedDate ?? 'Completed',
                  t?.ppms?.list?.columns?.performedBy ?? 'Performed By',
                  t?.ppms?.list?.columns?.status ?? 'Status',
                  t?.common?.actions ?? 'Actions'
                ].map(col => (
                  <TableCell
                    key={col}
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
                  <TableCell colSpan={8}>
                    <Box sx={{ textAlign: 'center', py: 6 }}>
                      <i className='ri-settings-3-line' style={{ fontSize: 40, opacity: 0.2 }} />
                      <Typography variant='body2' color='text.secondary' sx={{ mt: 1 }}>
                        {t?.ppms?.list?.noItems ?? 'No PPMs found'}
                      </Typography>
                    </Box>
                  </TableCell>
                </TableRow>
              ) : (
                data.map(ppm => (
                  <TableRow key={ppm.id} hover sx={{ '&:last-child td': { border: 0 } }}>
                    <TableCell sx={{ py: 2, px: 2 }}>
                      <Typography variant='caption' fontWeight={700} sx={{ fontFamily: 'monospace' }}>
                        {ppm.ppmNumber}
                      </Typography>
                    </TableCell>
                    <TableCell sx={{ py: 2, px: 2 }}>
                      <Typography variant='body2' fontWeight={600}>
                        {ppm.equipmentName ?? '—'}
                      </Typography>
                    </TableCell>
                    <TableCell sx={{ py: 2, px: 2 }}>
                      <Typography variant='body2'>{ppm.typeName ?? String(ppm.type)}</Typography>
                    </TableCell>
                    <TableCell sx={{ py: 2, px: 2 }}>
                      <Typography
                        variant='caption'
                        fontWeight={600}
                        color={isOverdue(ppm) ? 'error.main' : 'text.secondary'}
                      >
                        {formatDate(ppm.scheduledDate)}
                        {isOverdue(ppm) && (
                          <Typography component='span' variant='caption' color='error.main' sx={{ ml: 0.5 }}>
                            ({isAr ? 'متأخر' : 'Overdue'})
                          </Typography>
                        )}
                      </Typography>
                    </TableCell>
                    <TableCell sx={{ py: 2, px: 2 }}>
                      <Typography variant='caption' color='text.secondary'>
                        {formatDate(ppm.completedDate)}
                      </Typography>
                    </TableCell>
                    <TableCell sx={{ py: 2, px: 2 }}>
                      <Typography variant='body2'>{ppm.performedByName ?? '—'}</Typography>
                    </TableCell>
                    <TableCell sx={{ py: 2, px: 2 }}>
                      <Chip
                        size='small'
                        label={
                          ppm.isCompleted ? (t?.common?.completed ?? 'Completed') : (t?.common?.pending ?? 'Pending')
                        }
                        color={ppm.isCompleted ? 'success' : isOverdue(ppm) ? 'error' : 'warning'}
                        sx={{ height: 20, fontSize: '0.7rem', fontWeight: 700 }}
                      />
                    </TableCell>
                    <TableCell sx={{ py: 2, px: 2 }}>
                      {!ppm.isCompleted ? (
                        <PermissionGate permission={PERMISSIONS.EQUIPMENT.PPM_MANAGE}>
                          <Button
                            size='small'
                            variant='outlined'
                            color='success'
                            onClick={() => setCompletePpmTarget(ppm)}
                            sx={{ borderRadius: '8px', textTransform: 'none', fontSize: '0.75rem', fontWeight: 600 }}
                          >
                            {t?.ppms?.complete?.button ?? 'Complete'}
                          </Button>
                        </PermissionGate>
                      ) : (
                        <Typography variant='body2' color='text.disabled' sx={{ ml: 1 }}>
                          <i className='ri-check-double-line' style={{ fontSize: '1.2rem' }} />
                        </Typography>
                      )}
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

      {/* Complete PPM Dialog */}
      {completePpmTarget && (
        <CompletePPMDialog
          open={!!completePpmTarget}
          ppm={completePpmTarget}
          equipmentId={completePpmTarget.equipmentId}
          onClose={() => setCompletePpmTarget(null)}
          onSuccess={() => {
            setCompletePpmTarget(null)
            showSnackbar(isAr ? 'تم إكمال الصيانة بنجاح' : 'PPM completed successfully', 'success')
            routerRef.current.refresh()
          }}
        />
      )}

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

export default PPMList
