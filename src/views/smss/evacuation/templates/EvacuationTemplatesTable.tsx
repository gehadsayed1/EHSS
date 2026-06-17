'use client'

import {
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Typography,
  Chip,
  IconButton,
  Tooltip,
  CircularProgress,
  Paper,
  Switch
} from '@mui/material'

import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import type { EvacuationTemplateDto } from '../../module2/evacuations/types/evacuation-contracts'
import { useEvacuationTranslations } from '@/hooks/useEvacuationTranslations'

type Props = {
  data: EvacuationTemplateDto[]
  totalRows: number
  page: number
  pageSize: number
  loading: boolean
  togglingId: string | null
  onPageChange: (page: number) => void
  onPageSizeChange: (size: number) => void
  onView: (item: EvacuationTemplateDto) => void
  onEdit: (item: EvacuationTemplateDto) => void
  onDelete: (item: EvacuationTemplateDto) => void
  onToggle: (item: EvacuationTemplateDto) => void
}

const EvacuationTemplatesTable = ({
  data,
  totalRows,
  page,
  pageSize,
  loading,
  togglingId,
  onPageChange,
  onPageSizeChange,
  onView,
  onEdit,
  onDelete,
  onToggle
}: Props) => {
  const t = useEvacuationTranslations()
  const tl = t.templates.list
  const tc = t.common

  return (
    <Paper elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '16px', overflow: 'hidden' }}>
      <TableContainer>
        <Table size='small'>
          <TableHead>
            <TableRow sx={{ bgcolor: 'action.hover' }}>
              <TableCell sx={{ fontWeight: 700, fontSize: '0.8rem', py: 1.5 }}>{tl.columns.name}</TableCell>
              <TableCell sx={{ fontWeight: 700, fontSize: '0.8rem', py: 1.5 }}>{tl.columns.emergencyType}</TableCell>
              <TableCell sx={{ fontWeight: 700, fontSize: '0.8rem', py: 1.5 }} align='center'>
                {tl.columns.procedures}
              </TableCell>
              <TableCell sx={{ fontWeight: 700, fontSize: '0.8rem', py: 1.5 }} align='center'>
                {tl.columns.assemblyPoints}
              </TableCell>
              <TableCell sx={{ fontWeight: 700, fontSize: '0.8rem', py: 1.5 }} align='center'>
                {tl.columns.channels}
              </TableCell>
              <TableCell sx={{ fontWeight: 700, fontSize: '0.8rem', py: 1.5 }} align='center'>
                {tl.columns.roles}
              </TableCell>
              <TableCell sx={{ fontWeight: 700, fontSize: '0.8rem', py: 1.5 }} align='center'>
                {tl.columns.status}
              </TableCell>
              <TableCell sx={{ fontWeight: 700, fontSize: '0.8rem', py: 1.5 }}>{tl.columns.createdAt}</TableCell>
              <TableCell sx={{ fontWeight: 700, fontSize: '0.8rem', py: 1.5 }} align='right'>
                {tl.columns.actions}
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading && data.length === 0 ? (
              <TableRow>
                <TableCell colSpan={9} align='center' sx={{ py: 6 }}>
                  <CircularProgress size={32} color='warning' />
                </TableCell>
              </TableRow>
            ) : data.length === 0 ? (
              <TableRow>
                <TableCell colSpan={9} align='center' sx={{ py: 6 }}>
                  <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
                    <i
                      className='ri-file-list-3-line'
                      style={{ fontSize: 40, color: 'var(--mui-palette-text-disabled)' }}
                    />
                    <Typography variant='body2' color='text.secondary' fontWeight={600}>
                      {tl.noItems}
                    </Typography>
                    <Typography variant='caption' color='text.disabled'>
                      {tl.noItemsHint}
                    </Typography>
                  </Box>
                </TableCell>
              </TableRow>
            ) : (
              data.map(row => (
                <TableRow
                  key={row.id}
                  hover
                  sx={{
                    opacity: loading ? 0.6 : 1,
                    transition: 'opacity 0.2s',
                    '&:last-child td': { borderBottom: 0 }
                  }}
                >
                  {/* Name */}
                  <TableCell sx={{ py: 1.5 }}>
                    <Box>
                      <Typography variant='body2' fontWeight={600} color='text.primary'>
                        {row.name}
                      </Typography>
                      <Typography variant='caption' color='text.secondary'>
                        {row.nameAr}
                      </Typography>
                    </Box>
                  </TableCell>

                  {/* Emergency Type */}
                  <TableCell sx={{ py: 1.5 }}>
                    <Box>
                      <Typography variant='body2' color='text.primary'>
                        {row.emergencyType}
                      </Typography>
                      <Typography variant='caption' color='text.secondary'>
                        {row.emergencyTypeAr}
                      </Typography>
                    </Box>
                  </TableCell>

                  {/* Procedures count */}
                  <TableCell sx={{ py: 1.5 }} align='center'>
                    <Chip
                      label={row.generalProcedures?.length ?? 0}
                      size='small'
                      variant='outlined'
                      color='info'
                      sx={{ fontWeight: 700, minWidth: 32 }}
                    />
                  </TableCell>

                  {/* Assembly Points count */}
                  <TableCell sx={{ py: 1.5 }} align='center'>
                    <Chip
                      label={row.assemblyPoints?.length ?? 0}
                      size='small'
                      variant='outlined'
                      color='success'
                      sx={{ fontWeight: 700, minWidth: 32 }}
                    />
                  </TableCell>

                  {/* Channels count */}
                  <TableCell sx={{ py: 1.5 }} align='center'>
                    <Chip
                      label={row.communicationChannels?.length ?? 0}
                      size='small'
                      variant='outlined'
                      color='secondary'
                      sx={{ fontWeight: 700, minWidth: 32 }}
                    />
                  </TableCell>

                  {/* Roles count */}
                  <TableCell sx={{ py: 1.5 }} align='center'>
                    <Chip
                      label={row.roles?.length ?? 0}
                      size='small'
                      variant='outlined'
                      color='warning'
                      sx={{ fontWeight: 700, minWidth: 32 }}
                    />
                  </TableCell>

                  {/* Status toggle */}
                  <TableCell sx={{ py: 1.5 }} align='center'>
                    {togglingId === row.id ? (
                      <CircularProgress size={18} color='warning' />
                    ) : (
                      <Switch checked={row.isActive} onChange={() => onToggle(row)} color='warning' size='small' />
                    )}
                  </TableCell>

                  {/* Created At */}
                  <TableCell sx={{ py: 1.5 }}>
                    <Typography variant='caption' color='text.secondary'>
                      {new Date(row.createdAt).toLocaleDateString()}
                    </Typography>
                  </TableCell>

                  {/* Actions */}
                  <TableCell sx={{ py: 1.5 }} align='right'>
                    <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'flex-end' }}>
                      <Tooltip title={tc.view}>
                        <IconButton size='small' color='primary' onClick={() => onView(row)}>
                          <i className='ri-eye-line' style={{ fontSize: 16 }} />
                        </IconButton>
                      </Tooltip>
                      <PermissionGate permission={PERMISSIONS.EVACUATION.TEMPLATES_MANAGE}>
                        <Tooltip title={tc.edit}>
                          <IconButton size='small' color='warning' onClick={() => onEdit(row)}>
                            <i className='ri-edit-line' style={{ fontSize: 16 }} />
                          </IconButton>
                        </Tooltip>
                      </PermissionGate>
                      <PermissionGate permission={PERMISSIONS.EVACUATION.TEMPLATES_MANAGE}>
                        <Tooltip title={tc.delete}>
                          <IconButton size='small' color='error' onClick={() => onDelete(row)}>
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
      <TablePagination
        component='div'
        count={totalRows}
        page={page}
        rowsPerPage={pageSize}
        onPageChange={(_, p) => onPageChange(p)}
        onRowsPerPageChange={e => onPageSizeChange(parseInt(e.target.value, 10))}
        rowsPerPageOptions={[10, 25, 50]}
        labelRowsPerPage={tc.rowsPerPage}
        labelDisplayedRows={({ from, to, count }) => `${from}-${to} ${tc.of} ${count}`}
        sx={{ borderTop: '1px solid', borderColor: 'divider' }}
      />
    </Paper>
  )
}

export default EvacuationTemplatesTable
