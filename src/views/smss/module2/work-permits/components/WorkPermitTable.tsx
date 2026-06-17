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
import { useId, useMemo } from 'react'
import { useParams } from 'next/navigation'
import type { WorkPermitListItem } from '@/services/operations-safety-services/workPermits'
import type { Site } from '@/services/sitesService'
import type { Department } from '@/server/queries/lookupQueries'
import WorkPermitStatusBadge from './WorkPermitStatusBadge'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import { useWorkPermitTranslations } from '@/hooks/useWorkPermitTranslations'

interface WorkPermitTableProps {
  data: WorkPermitListItem[]
  loading: boolean
  error: string | null
  pagination: { pageIndex: number; pageSize: number }
  totalCount: number
  langValue: string
  onPageChange: (page: number) => void
  onPageSizeChange: (size: number) => void
  onEdit?: (permit: WorkPermitListItem) => void
  onDelete?: (permit: WorkPermitListItem) => void
  ssrSites?: Site[]
  ssrDepartments?: Department[]
}

const WorkPermitTable = ({
  data,
  loading,
  error,
  pagination,
  totalCount,
  langValue,
  onPageChange,
  onPageSizeChange,
  onEdit,
  onDelete,
  ssrSites = [],
  ssrDepartments = []
}: WorkPermitTableProps) => {
  const { lang } = useParams()
  const isAr = (Array.isArray(lang) ? lang[0] : lang) === 'ar'
  const t = useWorkPermitTranslations()

  const getLocationLabel = useMemo(() => {
    const siteMap = new Map(ssrSites.map(s => [s.id, s]))
    const deptMap = new Map(ssrDepartments.map(d => [d.id, d]))

    return (p: WorkPermitListItem) => {
      if (isAr && p.locationAr) return p.locationAr
      if (!isAr && p.location) return p.location
      if (isAr && p.location) return p.location

      const site = p.siteId ? siteMap.get(p.siteId) : undefined
      const dept = p.departmentId ? deptMap.get(p.departmentId) : undefined
      if (!site && !dept) return '\u2014'

      const siteName = isAr ? (site?.nameAr || site?.name) : site?.name
      const deptName = isAr ? (dept?.nameAr || dept?.name) : dept?.name
      return [siteName, deptName].filter(Boolean).join(' / ')
    }
  }, [ssrSites, ssrDepartments, isAr])
  const paginationLabelId = useId()
  const paginationSelectId = useId()

  const columns = [
    { key: 'permitNumber', label: t?.table?.columns?.permitNumber ?? 'Permit #' },
    { key: 'template', label: t?.table?.columns?.template ?? 'Template' },
    { key: 'location', label: t?.table?.columns?.location ?? 'Location' },
    { key: 'executor', label: t?.table?.columns?.executor ?? 'Executor' },
    { key: 'status', label: t?.table?.columns?.status ?? 'Status' }
  ]

  return (
    <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', overflow: 'hidden', borderRadius: '14px' }}>
      <TableContainer component={Paper} elevation={0} sx={{ overflowX: 'auto', scrollbarWidth: 'thin' }}>
        <Table sx={{ tableLayout: 'auto', minWidth: 950 }}>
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
                  width: 100,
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
                  {[...Array(columns.length + 1)].map((_, c) => (
                    <TableCell key={c}>
                      <Skeleton variant='text' animation='wave' height={24} width={c === 0 ? '80%' : '60%'} />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : error ? (
              <TableRow>
                <TableCell colSpan={columns.length + 1}>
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
                <TableCell colSpan={columns.length + 1}>
                  <Box sx={{ textAlign: 'center', py: 6 }}>
                    <i className='ri-file-key-line' style={{ fontSize: 40, opacity: 0.2 }} />
                    <Typography variant='body2' color='text.secondary' sx={{ mt: 1 }}>
                      {t?.table?.empty ?? 'No permits found'}
                    </Typography>
                  </Box>
                </TableCell>
              </TableRow>
            ) : (
              data.map(p => (
                <TableRow key={p.id} hover sx={{ cursor: 'pointer', '&:last-child td': { border: 0 } }}>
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
                        className='ri-file-key-line'
                        style={{ fontSize: 13, color: 'var(--mui-palette-warning-main)', opacity: 0.8 }}
                      />
                      <Typography
                        variant='caption'
                        color='warning.dark'
                        fontWeight={700}
                        sx={{ fontFamily: 'monospace', whiteSpace: 'nowrap' }}
                      >
                        {p.permitNumber}
                      </Typography>
                    </Box>
                  </TableCell>

                  <TableCell sx={{ py: 2, px: 2, minWidth: 150, verticalAlign: 'top' }}>
                    <Typography variant='body2' color='text.primary'>
                      {isAr ? p.templateNameAr || p.templateName : p.templateName ?? '\u2014'}
                    </Typography>
                  </TableCell>

                  <TableCell sx={{ py: 2, px: 2, minWidth: 150, verticalAlign: 'top' }}>
                    <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 0.75 }}>
                      <i className='ri-map-pin-line' style={{ fontSize: 13, opacity: 0.5, marginTop: 2 }} />
                      <Typography variant='body2' color='text.primary'>
                        {getLocationLabel(p)}
                      </Typography>
                    </Box>
                  </TableCell>

                  <TableCell sx={{ py: 2, px: 2, minWidth: 150, verticalAlign: 'top' }}>
                    <Typography variant='body2' fontWeight={600} color='text.primary'>
                      {isAr ? p.executorNameAr || p.executorName : p.executorName ?? '\u2014'}
                    </Typography>
                  </TableCell>

                  <TableCell sx={{ py: 2, px: 2, minWidth: 110, verticalAlign: 'top' }}>
                    <WorkPermitStatusBadge status={p.status} size='small' />
                  </TableCell>

                  <TableCell
                    align='center'
                    sx={{
                      py: 2,
                      px: 1,
                      width: 100,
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
                    <Box sx={{ display: 'flex', justifyContent: 'center', gap: 0.5 }}>
                      <Tooltip title={t?.common?.view ?? 'View'} arrow>
                        <Link href={`/${langValue}/operations-safety/work-permits/${p.id}`}>
                          <IconButton size='small' sx={{ color: 'primary.main' }}>
                            <i className='ri-eye-line' style={{ fontSize: 16 }} />
                          </IconButton>
                        </Link>
                      </Tooltip>
                      {onEdit && (
                        <PermissionGate permission={PERMISSIONS.PERMITS.EDIT}>
                          <Tooltip title={t?.common?.edit ?? 'Edit'} arrow>
                            <IconButton size='small' sx={{ color: 'warning.main' }} onClick={() => onEdit(p)}>
                              <i className='ri-edit-line' style={{ fontSize: 16 }} />
                            </IconButton>
                          </Tooltip>
                        </PermissionGate>
                      )}
                      {onDelete && (
                        <PermissionGate permission={PERMISSIONS.PERMITS.DELETE}>
                          <Tooltip title={t?.common?.delete ?? 'Delete'} arrow>
                            <IconButton size='small' sx={{ color: 'error.main' }} onClick={() => onDelete(p)}>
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
        rowsPerPageOptions={[5, 10, 25]}
        labelRowsPerPage={t?.common?.rowsPerPage ?? 'Rows per page'}
        labelDisplayedRows={({ from, to, count }) =>
          `${from}-${to} ${t?.common?.of ?? 'of'} ${count}`
        }
        slotProps={{
          select: {
            labelId: paginationLabelId,
            id: paginationSelectId,
          }
        }}
        sx={{ borderTop: 0 }}
      />
    </Card>
  )
}

export default WorkPermitTable
