'use client'

import Link from 'next/link'
import {
  Box,
  Typography,
  IconButton,
  Tooltip,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Card,
  Divider,
  TablePagination
} from '@mui/material'
import { useParams } from 'next/navigation'
import type { EquipmentDTO } from '@/types/equipment'
import EquipmentStatusBadge from './EquipmentStatusBadge'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import { useEquipmentTranslations } from '@/hooks/useEquipmentTranslations'

interface EquipmentTableProps {
  data: EquipmentDTO[]
  loading: boolean
  error: string | null
  pagination: { pageIndex: number; pageSize: number }
  totalCount: number
  langValue: string
  onPageChange: (page: number) => void
  onPageSizeChange: (size: number) => void
  onEdit?: (equipment: EquipmentDTO) => void
  onDelete?: (equipment: EquipmentDTO) => void
}

const EquipmentTable = ({
  data,
  loading,
  error,
  pagination,
  totalCount,
  langValue,
  onPageChange,
  onPageSizeChange,
  onEdit,
  onDelete
}: EquipmentTableProps) => {
  const { lang } = useParams()
  const isAr = (Array.isArray(lang) ? lang[0] : lang) === 'ar'
  const t = useEquipmentTranslations()

  const columns = [
    { key: 'equipmentNumber', label: t?.table?.columns?.equipmentNumber ?? 'Number' },
    { key: 'name', label: t?.table?.columns?.name ?? 'Name' },
    { key: 'type', label: t?.table?.columns?.type ?? 'Type' },
    { key: 'department', label: t?.table?.columns?.department ?? 'Department' },
    { key: 'location', label: t?.table?.columns?.location ?? 'Location' },
    { key: 'status', label: t?.table?.columns?.status ?? 'Status' },
    { key: 'warranty', label: t?.table?.columns?.warranty ?? 'Warranty' },
    { key: 'nextPpm', label: t?.table?.columns?.nextPpm ?? 'Next PPM' }
  ]

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return '—'
    return new Date(dateStr).toLocaleDateString(isAr ? 'ar-EG' : 'en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  const isPpmOverdue = (dateStr?: string) => {
    if (!dateStr) return false
    return new Date(dateStr) < new Date()
  }

  return (
    <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', overflow: 'hidden', borderRadius: '14px' }}>
      <TableContainer component={Paper} elevation={0} sx={{ overflowX: 'auto', scrollbarWidth: 'thin' }}>
        <Table sx={{ tableLayout: 'auto', minWidth: 1000 }}>
          <TableHead>
            <TableRow sx={{ bgcolor: 'customColors.tableHeaderBg' }}>
              {columns.map((col, index) => (
                <TableCell
                  key={col.key}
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
                  {col.label}
                </TableCell>
              ))}
              <TableCell
                align='right'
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
                {t?.table?.columns?.actions ?? 'Actions'}
              </TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {loading ? (
              [...Array(pagination.pageSize)].map((_, i) => (
                <TableRow key={`sk-${i}`}>
                  {[...Array(9)].map((_, c) => (
                    <TableCell key={c}>
                      <Skeleton variant='text' animation='wave' height={24} width={c === 0 ? '80%' : '60%'} />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : error ? (
              <TableRow>
                <TableCell colSpan={9}>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 2, py: 4 }}>
                    <i
                      className='ri-error-warning-line'
                      style={{ fontSize: 20, color: 'var(--mui-palette-error-main)' }}
                    />
                    <Typography variant='body2' color='error.main' fontWeight={500}>
                      {error}
                    </Typography>
                  </Box>
                </TableCell>
              </TableRow>
            ) : data.length === 0 ? (
              <TableRow>
                <TableCell colSpan={9}>
                  <Box sx={{ textAlign: 'center', py: 6 }}>
                    <i className='ri-tools-line' style={{ fontSize: 40, opacity: 0.2 }} />
                    <Typography variant='body2' color='text.secondary' sx={{ mt: 1 }}>
                      {t?.table?.empty ?? 'No equipment found'}
                    </Typography>
                  </Box>
                </TableCell>
              </TableRow>
            ) : (
              data.map(eq => (
                <TableRow key={eq.id} hover sx={{ cursor: 'pointer', '&:last-child td': { border: 0 } }}>
                  {/* Equipment number — sticky */}
                  <TableCell
                    sx={{
                      py: 2,
                      px: 2,
                      minWidth: 160,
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
                        className='ri-tools-line'
                        style={{ fontSize: 13, color: 'var(--mui-palette-primary-main)', opacity: 0.8 }}
                      />
                      <Typography
                        variant='caption'
                        color='primary.dark'
                        fontWeight={700}
                        sx={{ fontFamily: 'monospace', whiteSpace: 'nowrap' }}
                      >
                        {eq.equipmentNumber}
                      </Typography>
                    </Box>
                  </TableCell>

                  {/* Name */}
                  <TableCell sx={{ py: 2, px: 2, minWidth: 180, verticalAlign: 'top' }}>
                    <Typography variant='body2' fontWeight={600} color='text.primary'>
                      {isAr ? eq.nameAr : eq.name}
                    </Typography>
                    <Typography variant='caption' color='text.secondary'>
                      {eq.manufacturer} · {eq.model}
                    </Typography>
                  </TableCell>

                  {/* Type */}
                  <TableCell sx={{ py: 2, px: 2, minWidth: 140, verticalAlign: 'top' }}>
                    <Typography variant='body2' color='text.primary'>
                      {isAr ? (eq.equipmentTypeNameAr ?? eq.equipmentTypeName) : eq.equipmentTypeName}
                    </Typography>
                  </TableCell>

                  {/* Department */}
                  <TableCell sx={{ py: 2, px: 2, minWidth: 140, verticalAlign: 'top' }}>
                    <Typography variant='body2' color='text.primary'>
                      {eq.departmentName ?? '—'}
                    </Typography>
                  </TableCell>

                  {/* Location */}
                  <TableCell sx={{ py: 2, px: 2, minWidth: 140, verticalAlign: 'top' }}>
                    <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 0.75 }}>
                      <i className='ri-map-pin-line' style={{ fontSize: 13, opacity: 0.5, marginTop: 2 }} />
                      <Typography variant='body2' color='text.primary'>
                        {isAr ? eq.locationAr || eq.location : eq.location}
                      </Typography>
                    </Box>
                  </TableCell>

                  {/* Status */}
                  <TableCell sx={{ py: 2, px: 2, minWidth: 130, verticalAlign: 'top' }}>
                    <EquipmentStatusBadge status={eq.status} statusName={eq.statusName} size='small' />
                  </TableCell>

                  {/* Warranty */}
                  <TableCell sx={{ py: 2, px: 2, minWidth: 100, verticalAlign: 'top' }}>
                    {eq.isUnderWarranty ? (
                      <Box
                        component='span'
                        sx={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 0.5,
                          px: 1.25,
                          py: 0.25,
                          borderRadius: '8px',
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          color: 'info.dark',
                          bgcolor: 'info.lighter'
                        }}
                      >
                        <i className='ri-shield-check-fill' style={{ fontSize: 12 }} />
                        {isAr ? 'تحت الضمان' : 'Under Warranty'}
                      </Box>
                    ) : (
                      <Typography variant='caption' color='text.disabled'>
                        —
                      </Typography>
                    )}
                  </TableCell>

                  {/* Next PPM */}
                  <TableCell sx={{ py: 2, px: 2, minWidth: 120, verticalAlign: 'top' }}>
                    <Typography
                      variant='caption'
                      fontWeight={600}
                      color={isPpmOverdue(eq.nextPpmDate) ? 'error.main' : 'text.secondary'}
                    >
                      {formatDate(eq.nextPpmDate)}
                    </Typography>
                  </TableCell>

                  {/* Actions — sticky */}
                  <TableCell
                    align='right'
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
                    <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 0.5 }}>
                      <Tooltip title={t?.common?.view ?? 'View'} arrow>
                        <Link href={`/${langValue}/operations-safety/equipment/${eq.id}`}>
                          <IconButton size='small' sx={{ color: 'primary.main' }}>
                            <i className='ri-eye-line' style={{ fontSize: 16 }} />
                          </IconButton>
                        </Link>
                      </Tooltip>
                      {onEdit && (
                        <PermissionGate permission={PERMISSIONS.EQUIPMENT.EDIT}>
                          <Tooltip title={t?.common?.edit ?? 'Edit'} arrow>
                            <IconButton size='small' sx={{ color: 'warning.main' }} onClick={() => onEdit(eq)}>
                              <i className='ri-edit-line' style={{ fontSize: 16 }} />
                            </IconButton>
                          </Tooltip>
                        </PermissionGate>
                      )}
                      {onDelete && (
                        <PermissionGate permission={PERMISSIONS.EQUIPMENT.DELETE}>
                          <Tooltip title={t?.common?.delete ?? 'Delete'} arrow>
                            <IconButton size='small' sx={{ color: 'error.main' }} onClick={() => onDelete(eq)}>
                              <i className='ri-delete-bin-line' style={{ fontSize: 16 }} />
                            </IconButton>
                          </Tooltip>
                        </PermissionGate>
                      )}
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
        page={pagination.pageIndex}
        onPageChange={(_, page) => onPageChange(page)}
        rowsPerPage={pagination.pageSize}
        onRowsPerPageChange={e => onPageSizeChange(Number(e.target.value))}
        rowsPerPageOptions={[5, 10, 25, 50]}
        labelRowsPerPage={t?.common?.rowsPerPage ?? 'Rows per page:'}
        labelDisplayedRows={({ from, to, count }) => `${from}-${to} ${t?.common?.of ?? 'of'} ${count}`}
        sx={{ borderTop: 0 }}
      />
    </Card>
  )
}

export default EquipmentTable
