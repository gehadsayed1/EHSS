'use client'

/**
 * EnvTemplatesTable — paginated table for the templates admin list.
 * Translations: useEnvironmentalTranslations → t.templates.list / t.common
 */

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
  Paper
} from '@mui/material'

import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import type { EnvironmentalTemplateListItemDTO } from '@/services/operations-safety-services/environmental'
import { useEnvironmentalTranslations } from '@/hooks/useEnvironmentalTranslations'

type Props = {
  data: EnvironmentalTemplateListItemDTO[]
  totalRows: number
  page: number
  pageSize: number
  loading: boolean
  onPageChange: (page: number) => void
  onPageSizeChange: (size: number) => void
  onEdit: (item: EnvironmentalTemplateListItemDTO) => void
  onDelete: (item: EnvironmentalTemplateListItemDTO) => void
}

const EnvTemplatesTable = ({
  data,
  totalRows,
  page,
  pageSize,
  loading,
  onPageChange,
  onPageSizeChange,
  onEdit,
  onDelete
}: Props) => {
  const t = useEnvironmentalTranslations()
  const cols = t?.templates?.list?.columns
  const tc = t?.common

  return (
    <Paper elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '16px', overflow: 'hidden' }}>
      <TableContainer>
        <Table size='small'>
          <TableHead>
            <TableRow sx={{ bgcolor: 'action.hover' }}>
              <TableCell sx={{ fontWeight: 700, fontSize: '0.8rem', py: 1.5 }}>{cols?.name ?? 'Name'}</TableCell>
              <TableCell sx={{ fontWeight: 700, fontSize: '0.8rem', py: 1.5 }}>
                {cols?.caseType ?? 'Case Type'}
              </TableCell>
              <TableCell sx={{ fontWeight: 700, fontSize: '0.8rem', py: 1.5 }} align='center'>
                {cols?.requirements ?? 'Requirements'}
              </TableCell>
              <TableCell sx={{ fontWeight: 700, fontSize: '0.8rem', py: 1.5 }} align='center'>
                {cols?.status ?? 'Status'}
              </TableCell>
              <TableCell sx={{ fontWeight: 700, fontSize: '0.8rem', py: 1.5 }}>
                {cols?.createdAt ?? 'Created At'}
              </TableCell>
              <TableCell sx={{ fontWeight: 700, fontSize: '0.8rem', py: 1.5 }} align='right'>
                {cols?.actions ?? 'Actions'}
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading && data.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} align='center' sx={{ py: 6 }}>
                  <CircularProgress size={32} />
                </TableCell>
              </TableRow>
            ) : data.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} align='center' sx={{ py: 6 }}>
                  <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
                    <i
                      className='ri-file-list-3-line'
                      style={{ fontSize: 40, color: 'var(--mui-palette-text-disabled)' }}
                    />
                    <Typography variant='body2' color='text.secondary' fontWeight={600}>
                      {t?.templates?.list?.noItems ?? 'No templates found'}
                    </Typography>
                    <Typography variant='caption' color='text.disabled'>
                      {t?.templates?.list?.noItemsHint ?? 'Start by creating your first template'}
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
                  <TableCell sx={{ py: 1.5 }}>
                    <Typography variant='body2' color='text.secondary'>
                      {row.caseTypeName}
                    </Typography>
                  </TableCell>
                  <TableCell sx={{ py: 1.5 }} align='center'>
                    <Chip
                      label={row.requirements?.length ?? 0}
                      size='small'
                      variant='outlined'
                      color='info'
                      sx={{ fontWeight: 700, minWidth: 36 }}
                    />
                  </TableCell>
                  <TableCell sx={{ py: 1.5 }} align='center'>
                    <Chip
                      label={row.isActive ? (tc?.active ?? 'Active') : (tc?.inactive ?? 'Inactive')}
                      size='small'
                      color={row.isActive ? 'success' : 'default'}
                      sx={{ fontWeight: 600, fontSize: '0.72rem' }}
                    />
                  </TableCell>
                  <TableCell sx={{ py: 1.5 }}>
                    <Typography variant='caption' color='text.secondary'>
                      {new Date(row.createdAt).toLocaleDateString()}
                    </Typography>
                  </TableCell>
                  <TableCell sx={{ py: 1.5 }} align='right'>
                    <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'flex-end' }}>
                      <PermissionGate permission={PERMISSIONS.ENVIRONMENTAL.TEMPLATES_MANAGE}>
                        <Tooltip title={tc?.edit ?? 'Edit'}>
                          <IconButton size='small' color='primary' onClick={() => onEdit(row)}>
                            <i className='ri-edit-line' style={{ fontSize: 16 }} />
                          </IconButton>
                        </Tooltip>
                      </PermissionGate>
                      <PermissionGate permission={PERMISSIONS.ENVIRONMENTAL.TEMPLATES_MANAGE}>
                        <Tooltip title={tc?.delete ?? 'Delete'}>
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
        labelRowsPerPage={tc?.rowsPerPage ?? 'Rows per page'}
        labelDisplayedRows={({ from, to, count }) => `${from}-${to} ${tc?.of ?? 'of'} ${count}`}
        sx={{ borderTop: '1px solid', borderColor: 'divider' }}
      />
    </Paper>
  )
}

export default EnvTemplatesTable
