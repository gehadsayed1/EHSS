'use client'

import {
  Box,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Card,
  Divider,
  TablePagination,
  Skeleton,
  IconButton,
  Tooltip,
  Chip
} from '@mui/material'

import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import type { ConfinedSpaceTemplateListItemDTO } from '@/services/operations-safety-services/confinedSpace'
import { useConfinedSpaceTranslations } from '@/hooks/useConfinedSpaceTranslations'

interface ConfinedSpaceTemplateTableProps {
  data: ConfinedSpaceTemplateListItemDTO[]
  totalRows: number
  page: number
  pageSize: number
  loading: boolean
  onPageChange: (page: number) => void
  onPageSizeChange: (size: number) => void
  onView: (item: ConfinedSpaceTemplateListItemDTO) => void
  onEdit: (item: ConfinedSpaceTemplateListItemDTO) => void
  onDelete: (item: ConfinedSpaceTemplateListItemDTO) => void
}

const ConfinedSpaceTemplateTable = ({
  data,
  totalRows,
  page,
  pageSize,
  loading,
  onPageChange,
  onPageSizeChange,
  onView,
  onEdit,
  onDelete
}: ConfinedSpaceTemplateTableProps) => {
  const t = useConfinedSpaceTranslations()
  const tc = t?.common

  return (
    <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '14px', overflow: 'hidden' }}>
      <TableContainer component={Paper} elevation={0} sx={{ overflowX: 'auto' }}>
        <Table sx={{ minWidth: 700 }}>
          <TableHead>
            <TableRow sx={{ bgcolor: 'customColors.tableHeaderBg' }}>
              <TableCell sx={{ fontWeight: 700, fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: 0.7, color: 'text.secondary', py: 1.5, px: 2 }}>
                {t?.templates?.list?.columns?.name ?? 'Name'}
              </TableCell>
              <TableCell sx={{ fontWeight: 700, fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: 0.7, color: 'text.secondary', py: 1.5, px: 2 }}>
                {t?.templates?.list?.columns?.hazards ?? 'Hazards'}
              </TableCell>
              <TableCell sx={{ fontWeight: 700, fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: 0.7, color: 'text.secondary', py: 1.5, px: 2 }}>
                {t?.templates?.list?.columns?.conditions ?? 'Conditions'}
              </TableCell>
              <TableCell sx={{ fontWeight: 700, fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: 0.7, color: 'text.secondary', py: 1.5, px: 2 }}>
                {t?.templates?.list?.columns?.status ?? 'Status'}
              </TableCell>
              <TableCell sx={{ fontWeight: 700, fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: 0.7, color: 'text.secondary', py: 1.5, px: 2 }}>
                {t?.templates?.list?.columns?.createdAt ?? 'Created At'}
              </TableCell>
              <TableCell align='center' sx={{ fontWeight: 700, fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: 0.7, color: 'text.secondary', py: 1.5, px: 2, width: 100 }}>
                {t?.templates?.list?.columns?.actions ?? 'Actions'}
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              [...Array(pageSize)].map((_, i) => (
                <TableRow key={`sk-${i}`}>
                  {[...Array(6)].map((_, c) => (
                    <TableCell key={c}><Skeleton variant='text' height={24} /></TableCell>
                  ))}
                </TableRow>
              ))
            ) : data.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} align='center' sx={{ py: 6 }}>
                  <Typography variant='body2' color='text.secondary'>
                    {t?.templates?.list?.noItems ?? 'No templates found'}
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              data.map(item => (
                <TableRow key={item.id} hover>
                  <TableCell sx={{ py: 1.5, px: 2 }}>
                    <Typography variant='body2' fontWeight={600}>
                      {item.name}
                    </Typography>
                    {item.description && (
                      <Typography variant='caption' color='text.secondary' sx={{ display: 'block' }}>
                        {item.description}
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell sx={{ py: 1.5, px: 2 }}>
                    <Chip
                      size='small'
                      label={item.hazards.length}
                      color='warning'
                      variant='outlined'
                      sx={{ borderRadius: '6px' }}
                    />
                  </TableCell>
                  <TableCell sx={{ py: 1.5, px: 2 }}>
                    <Chip
                      size='small'
                      label={item.entryConditions.length}
                      color='info'
                      variant='outlined'
                      sx={{ borderRadius: '6px' }}
                    />
                  </TableCell>
                  <TableCell sx={{ py: 1.5, px: 2 }}>
                    <Box
                      component='span'
                      sx={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        px: 1.25,
                        py: 0.25,
                        borderRadius: '8px',
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        ...(item.isActive
                          ? { color: 'success.dark', bgcolor: 'success.lighter' }
                          : { color: 'text.secondary', bgcolor: 'action.hover' })
                      }}
                    >
                      {item.isActive ? (tc?.active ?? 'Active') : (tc?.inactive ?? 'Inactive')}
                    </Box>
                  </TableCell>
                  <TableCell sx={{ py: 1.5, px: 2 }}>
                    <Typography variant='caption' color='text.secondary'>
                      {new Date(item.createdAt).toLocaleDateString()}
                    </Typography>
                  </TableCell>
                  <TableCell sx={{ py: 1.5, px: 2 }} align='center'>
                    <Box sx={{ display: 'flex', justifyContent: 'center', gap: 0.5 }}>
                      <Tooltip title={tc?.view ?? 'View'} arrow>
                        <IconButton size='small' color='info' onClick={() => onView(item)}>
                          <i className='ri-eye-line' style={{ fontSize: 15 }} />
                        </IconButton>
                      </Tooltip>
                      <PermissionGate permission={PERMISSIONS.CONFINED_SPACES.TEMPLATES_MANAGE}>
                        <Tooltip title={tc?.edit ?? 'Edit'} arrow>
                          <IconButton size='small' color='primary' onClick={() => onEdit(item)}>
                            <i className='ri-pencil-line' style={{ fontSize: 15 }} />
                          </IconButton>
                        </Tooltip>
                      </PermissionGate>
                      <PermissionGate permission={PERMISSIONS.CONFINED_SPACES.TEMPLATES_MANAGE}>
                        <Tooltip title={tc?.delete ?? 'Delete'} arrow>
                          <IconButton size='small' color='error' onClick={() => onDelete(item)}>
                            <i className='ri-delete-bin-line' style={{ fontSize: 15 }} />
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
        count={totalRows}
        page={page}
        onPageChange={(_, p) => onPageChange(p)}
        rowsPerPage={pageSize}
        onRowsPerPageChange={e => onPageSizeChange(Number(e.target.value))}
        rowsPerPageOptions={[5, 10, 25]}
        labelRowsPerPage={tc?.rowsPerPage ?? 'Rows per page'}
        labelDisplayedRows={({ from, to, count }) => `${from}-${to} ${tc?.of ?? 'of'} ${count}`}
        sx={{ borderTop: 0 }}
      />
    </Card>
  )
}

export default ConfinedSpaceTemplateTable
