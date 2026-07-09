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
  TablePagination,
  Chip
} from '@mui/material'
import type { InspectionDTO, PagedResult, EquipmentTypeDTO, ChecklistDTO } from '@/types/equipment'
import { InspectionResult } from '@/types/equipment'
import { useEquipmentTranslations } from '@/hooks/useEquipmentTranslations'
import { DEFAULT_PAGE_SIZE } from '@/lib/pagination'
import ExportButton from '@/components/shared/ExportButton'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import { eqInspExportColumns } from '@/utils/exportColumns'
import axiosInstance from '@/libs/axios'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'

type Props = {
  initialInspections: PagedResult<InspectionDTO> | undefined
  ssrTypes: EquipmentTypeDTO[]
  ssrChecklists: ChecklistDTO[]
}

const EquipmentInspectionsList = ({ initialInspections }: Props) => {
  const { lang } = useParams()
  const isAr = (Array.isArray(lang) ? lang[0] : lang) === 'ar'
  const t = useEquipmentTranslations()

  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE)

  const data = initialInspections?.items ?? []
  const totalCount = initialInspections?.totalCount ?? 0

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return '—'
    return new Date(dateStr).toLocaleDateString(isAr ? 'ar-EG' : 'en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <Box>
          <Typography variant='h5' fontWeight={700}>
            {t?.inspections?.page?.title ?? 'Equipment Inspections'}
          </Typography>
          <Typography variant='body2' color='text.secondary'>
            {t?.inspections?.page?.subtitle ?? 'View all inspection records'}
          </Typography>
        </Box>
        <ExportButton
          fetcher={async () => {
            const resp = await axiosInstance.get(ENDPOINT_PATHS.equipment.inspections.listPaged, { params: { Page: 1, PageSize: 10000 } })
            return (resp.data as PagedResult<InspectionDTO>).items || []
          }}
          columns={eqInspExportColumns}
          filename='equipment-inspections'
          sheetName='Inspections'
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
                  t?.inspections?.list?.columns?.inspectionNumber ?? 'Number',
                  t?.inspections?.list?.columns?.equipment ?? 'Equipment',
                  t?.inspections?.list?.columns?.checklist ?? 'Checklist',
                  t?.inspections?.list?.columns?.inspector ?? 'Inspector',
                  t?.inspections?.list?.columns?.date ?? 'Date',
                  t?.inspections?.list?.columns?.result ?? 'Result'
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
                      <i className='ri-file-search-line' style={{ fontSize: 40, opacity: 0.2 }} />
                      <Typography variant='body2' color='text.secondary' sx={{ mt: 1 }}>
                        {t?.inspections?.list?.noItems ?? 'No inspections found'}
                      </Typography>
                    </Box>
                  </TableCell>
                </TableRow>
              ) : (
                data.map(insp => {
                  const overallResult = insp.failCount > 0 ? InspectionResult.FAIL : InspectionResult.PASS
                  return (
                    <TableRow key={insp.id} hover sx={{ '&:last-child td': { border: 0 } }}>
                      <TableCell sx={{ py: 2, px: 2 }}>
                        <Typography variant='caption' fontWeight={700} sx={{ fontFamily: 'monospace' }}>
                          {insp.inspectionNumber}
                        </Typography>
                      </TableCell>
                      <TableCell sx={{ py: 2, px: 2 }}>
                        <Typography variant='body2' fontWeight={600}>
                          {insp.equipmentName ?? '—'}
                        </Typography>
                      </TableCell>
                      <TableCell sx={{ py: 2, px: 2 }}>
                        <Typography variant='body2'>{insp.checklistName ?? '—'}</Typography>
                      </TableCell>
                      <TableCell sx={{ py: 2, px: 2 }}>
                        <Typography variant='body2'>{insp.inspectorName ?? '—'}</Typography>
                      </TableCell>
                      <TableCell sx={{ py: 2, px: 2 }}>
                        <Typography variant='caption' color='text.secondary'>
                          {formatDate(insp.inspectionDate)}
                        </Typography>
                      </TableCell>
                      <TableCell sx={{ py: 2, px: 2 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Chip
                            size='small'
                            label={
                              overallResult === InspectionResult.PASS
                                ? (t?.inspections?.result?.pass ?? 'Pass')
                                : (t?.inspections?.result?.fail ?? 'Fail')
                            }
                            color={overallResult === InspectionResult.PASS ? 'success' : 'error'}
                            sx={{ height: 20, fontSize: '0.7rem', fontWeight: 700 }}
                          />
                          <Typography variant='caption' color='text.secondary'>
                            {insp.passCount}P / {insp.failCount}F
                          </Typography>
                        </Box>
                      </TableCell>
                    </TableRow>
                  )
                })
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

export default EquipmentInspectionsList
