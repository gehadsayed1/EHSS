'use client'

import { useState } from 'react'
import { useParams } from 'next/navigation'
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
  TablePagination
} from '@mui/material'
import type { CalibrationDTO, PagedResult, EquipmentTypeDTO } from '@/types/equipment'
import { useEquipmentTranslations } from '@/hooks/useEquipmentTranslations'
import { DEFAULT_PAGE_SIZE } from '@/lib/pagination'
import ExportButton from '@/components/shared/ExportButton'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import { calibrationExportColumns } from '@/utils/exportColumns'
import axiosInstance from '@/libs/axios'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'

type Props = {
  initialCalibrations: PagedResult<CalibrationDTO> | undefined
  ssrTypes: EquipmentTypeDTO[]
}

const CalibrationList = ({ initialCalibrations }: Props) => {
  const { lang } = useParams()
  const isAr = (Array.isArray(lang) ? lang[0] : lang) === 'ar'
  const t = useEquipmentTranslations()

  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE)

  const data = initialCalibrations?.items ?? []
  const totalCount = initialCalibrations?.totalCount ?? 0

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return '—'
    return new Date(dateStr).toLocaleDateString(isAr ? 'ar-EG' : 'en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  const isOverdue = (cal: CalibrationDTO) => !!cal.nextCalibrationDate && new Date(cal.nextCalibrationDate) < new Date()

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <Box>
          <Typography variant='h5' fontWeight={700}>
            {t?.calibrations?.page?.title ?? 'Calibrations'}
          </Typography>
          <Typography variant='body2' color='text.secondary'>
            {t?.calibrations?.page?.subtitle ?? 'Track all equipment calibration records'}
          </Typography>
        </Box>
        <ExportButton
          fetcher={async () => {
            const resp = await axiosInstance.get(ENDPOINT_PATHS.equipment.calibrations.listPaged, { params: { Page: 1, PageSize: 10000 } })
            return (resp.data as PagedResult<CalibrationDTO>).items || []
          }}
          columns={calibrationExportColumns}
          filename='calibrations'
          sheetName='Calibrations'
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
                  t?.calibrations?.list?.columns?.calibrationNumber ?? 'Number',
                  t?.calibrations?.list?.columns?.equipment ?? 'Equipment',
                  t?.calibrations?.list?.columns?.date ?? 'Calibration Date',
                  t?.calibrations?.list?.columns?.nextDate ?? 'Next Date',
                  t?.calibrations?.list?.columns?.performedBy ?? 'Performed By',
                  t?.calibrations?.list?.columns?.certificate ?? 'Certificate'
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
                  <TableCell colSpan={6}>
                    <Box sx={{ textAlign: 'center', py: 6 }}>
                      <i className='ri-scales-line' style={{ fontSize: 40, opacity: 0.2 }} />
                      <Typography variant='body2' color='text.secondary' sx={{ mt: 1 }}>
                        {t?.calibrations?.list?.noItems ?? 'No calibrations found'}
                      </Typography>
                    </Box>
                  </TableCell>
                </TableRow>
              ) : (
                data.map(cal => (
                  <TableRow key={cal.id} hover sx={{ '&:last-child td': { border: 0 } }}>
                    <TableCell sx={{ py: 2, px: 2 }}>
                      <Typography variant='caption' fontWeight={700} sx={{ fontFamily: 'monospace' }}>
                        {cal.calibrationNumber}
                      </Typography>
                    </TableCell>
                    <TableCell sx={{ py: 2, px: 2 }}>
                      <Typography variant='body2' fontWeight={600}>
                        {cal.equipmentName ?? '—'}
                      </Typography>
                    </TableCell>
                    <TableCell sx={{ py: 2, px: 2 }}>
                      <Typography variant='caption' color='text.secondary'>
                        {formatDate(cal.calibrationDate)}
                      </Typography>
                    </TableCell>
                    <TableCell sx={{ py: 2, px: 2 }}>
                      <Typography
                        variant='caption'
                        fontWeight={600}
                        color={isOverdue(cal) ? 'error.main' : 'text.secondary'}
                      >
                        {formatDate(cal.nextCalibrationDate)}
                        {isOverdue(cal) && (
                          <Typography component='span' variant='caption' color='error.main' sx={{ ml: 0.5 }}>
                            ({isAr ? 'متأخر' : 'Overdue'})
                          </Typography>
                        )}
                      </Typography>
                    </TableCell>
                    <TableCell sx={{ py: 2, px: 2 }}>
                      <Typography variant='body2'>{cal.performedBy}</Typography>
                    </TableCell>
                    <TableCell sx={{ py: 2, px: 2 }}>
                      <Typography variant='caption' color='text.secondary'>
                        {cal.certificateNumber ?? '—'}
                      </Typography>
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
    </Box>
  )
}

export default CalibrationList
