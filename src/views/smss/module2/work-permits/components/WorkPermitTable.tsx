'use client'

import { useMemo } from 'react'
import { useParams, useRouter } from 'next/navigation'
import {
  Box, Typography, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  IconButton, TablePagination, Paper, Skeleton
} from '@mui/material'
import { Eye, SquarePen, Trash2, MapPin, User } from 'lucide-react'
import WorkPermitStatusBadge from './WorkPermitStatusBadge'
import { useWorkPermitTranslations } from '@/hooks/useWorkPermitTranslations'
import type { WorkPermitListItem } from '@/services/operations-safety-services/workPermits'

interface Props {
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
}

const WorkPermitTable = ({
  data, loading, error, pagination, totalCount, langValue,
  onPageChange, onPageSizeChange, onEdit, onDelete
}: Props) => {
  const router = useRouter()
  const { lang } = useParams()
  const t = useWorkPermitTranslations()

  const columns = useMemo(() => [
    { id: 'permitNumber', label: t?.table?.columns?.permitNumber ?? 'Permit Number' },
    { id: 'template', label: t?.table?.columns?.template ?? 'Template' },
    { id: 'location', label: t?.table?.columns?.location ?? 'Location' },
    { id: 'executor', label: t?.table?.columns?.executor ?? 'Executor' },
    { id: 'status', label: t?.table?.columns?.status ?? 'Status' },
    { id: 'actions', label: '' }
  ], [t])

  if (error) {
    return (
      <Paper sx={{ p: 4, textAlign: 'center', borderRadius: 2 }}>
        <Typography color='error'>{error}</Typography>
      </Paper>
    )
  }

  return (
    <Paper sx={{ borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
      <TableContainer>
        <Table>
          <TableHead>
            <TableRow>
              {columns.map(col => (
                <TableCell key={col.id} sx={{ fontWeight: 700, color: 'text.secondary', fontSize: '0.8rem' }}>
                  {col.label}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              Array.from({ length: pagination.pageSize }).map((_, i) => (
                <TableRow key={i}>
                  {columns.map(col => (
                    <TableCell key={col.id}><Skeleton variant='text' width={col.id === 'actions' ? 60 : 120} /></TableCell>
                  ))}
                </TableRow>
              ))
            ) : data.length === 0 ? (
              <TableRow>
                <TableCell colSpan={columns.length} align='center' sx={{ py: 6 }}>
                  <Typography color='text.secondary'>{t?.table?.empty ?? 'No permits found'}</Typography>
                </TableCell>
              </TableRow>
            ) : (
              data.map(row => (
                <TableRow
                  key={row.id}
                  hover
                  sx={{ cursor: 'pointer', '&:hover': { bgcolor: 'action.hover' } }}
                  onClick={() => router.push(`/${lang}/operations-safety/work-permits/${row.id}`)}
                >
                  <TableCell>
                    <Typography color='primary.main' fontWeight={600} fontSize='0.85rem'>
                      {row.permitNumber}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant='body2'>{langValue === 'ar' ? row.templateNameAr : row.templateName}</Typography>
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <MapPin size={14} style={{ opacity: 0.5 }} />
                      <Typography variant='body2'>{langValue === 'ar' ? row.locationAr : row.location}</Typography>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <User size={14} style={{ opacity: 0.5 }} />
                      <Typography variant='body2'>{langValue === 'ar' ? row.executorNameAr : row.executorName}</Typography>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <WorkPermitStatusBadge status={row.status} size='small' />
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', gap: 0.5 }} onClick={e => e.stopPropagation()}>
                      <IconButton size='small' onClick={() => router.push(`/${lang}/operations-safety/work-permits/${row.id}`)}>
                        <Eye size={18} />
                      </IconButton>
                      {onEdit && (
                        <IconButton size='small' onClick={() => onEdit(row)}>
                          <SquarePen size={18} />
                        </IconButton>
                      )}
                      {onDelete && (
                        <IconButton size='small' onClick={() => onDelete(row)}>
                          <Trash2 size={18} />
                        </IconButton>
                      )}
                    </Box>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
      <TablePagination
        rowsPerPageOptions={[5, 10, 25, 50]}
        component='div'
        count={totalCount}
        rowsPerPage={pagination.pageSize}
        page={pagination.pageIndex}
        onPageChange={(_, p) => onPageChange(p)}
        onRowsPerPageChange={e => onPageSizeChange(Number(e.target.value))}
      />
    </Paper>
  )
}

export default WorkPermitTable
