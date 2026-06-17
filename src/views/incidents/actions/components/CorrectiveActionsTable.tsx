'use client'

import {
  Typography,
  Box,
  Chip,
  TablePagination,
  IconButton,
  Tooltip,
  Table,
  TableContainer,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Paper,
  Divider,
  CardContent
} from '@mui/material'

import type { CorrectiveAction } from '@/types/incidents'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import { getPriorityColor, getPriorityLocalName, getStatusColor } from './constants'

interface CorrectiveActionsTableProps {
  items: CorrectiveAction[]
  totalCount: number
  page: number
  pageSize: number
  onPageChange: (page: number) => void
  onPageSizeChange: (size: number) => void
  loading: boolean
  searchTerm: string
  statusFilter: number | 'all'
  locale: string
  session: any
  hasPermission: (perm: string) => boolean
  shared: any
  hasFilters: boolean
  onStartTask: (action: CorrectiveAction) => void
  onComplete: (action: CorrectiveAction) => void
  onApprove: (action: CorrectiveAction) => void
  onReject: (action: CorrectiveAction) => void
  onDelete: (action: CorrectiveAction) => void
  onAttachments: (action: CorrectiveAction) => void
}

export default function CorrectiveActionsTable({
  items,
  totalCount,
  page,
  pageSize,
  onPageChange,
  onPageSizeChange,
  loading,
  searchTerm,
  statusFilter,
  locale,
  session,
  hasPermission,
  shared,
  hasFilters,
  onStartTask,
  onComplete,
  onApprove,
  onReject,
  onDelete,
  onAttachments
}: CorrectiveActionsTableProps) {
  if (loading && items.length === 0 && !searchTerm) return null

  if (items.length === 0) {
    return (
      <CardContent sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', py: 12, gap: 1.5 }}>
        <Box sx={{ width: 64, height: 64, borderRadius: '50%', bgcolor: 'action.hover', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', mb: 1 }}>
          <i className='ri-checkbox-circle-line' style={{ fontSize: 32, opacity: 0.4, color: 'var(--mui-palette-primary-main)' }} />
        </Box>
        <Typography variant='h6' fontWeight={600} color='text.secondary'>
          {hasFilters ? (shared.NoResultsFound || 'No results found') : (shared.NoCorrectiveActions || 'No corrective actions')}
        </Typography>
        <Typography variant='body2' color='text.disabled' sx={{ maxWidth: 360, textAlign: 'center' }}>
          {hasFilters
            ? (shared.TryAdjustingFilters || 'Try adjusting your search or filter criteria.')
            : (shared.NoCorrectiveActionsHint || 'No corrective actions found for the current filters.')}
        </Typography>
      </CardContent>
    )
  }

  return (
    <>
      <TableContainer component={Paper} elevation={0} sx={{
        overflowX: 'auto',
        '&::-webkit-scrollbar': { height: 6 },
        '&::-webkit-scrollbar-track': { bgcolor: 'transparent' },
        '&::-webkit-scrollbar-thumb': { bgcolor: 'divider', borderRadius: 3 },
        '&:hover::-webkit-scrollbar-thumb': { bgcolor: 'text.disabled' },
        scrollbarWidth: 'thin',
        scrollbarColor: 'var(--mui-palette-divider) transparent'
      }}>
        <Table sx={{ minWidth: 1400 }}>
          <TableHead>
            <TableRow sx={{ bgcolor: 'customColors.tableHeaderBg' }}>
              <TableCell sx={{ fontWeight: 700, fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: 0.7, color: 'text.secondary', py: 1.5, px: 2, whiteSpace: 'nowrap', position: 'sticky', left: 0, zIndex: 2, bgcolor: 'customColors.tableHeaderBg' }}>{shared.ActionNumber || 'Action #'}</TableCell>
              <TableCell sx={{ fontWeight: 700, fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: 0.7, color: 'text.secondary', py: 1.5, px: 2, whiteSpace: 'nowrap' }}>{shared.IncidentNumber || 'Incident #'}</TableCell>
              <TableCell sx={{ fontWeight: 700, fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: 0.7, color: 'text.secondary', py: 1.5, px: 2, whiteSpace: 'nowrap' }}>{shared.InvestigationNumber || 'Investigation #'}</TableCell>
              <TableCell sx={{ fontWeight: 700, fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: 0.7, color: 'text.secondary', py: 1.5, px: 2, whiteSpace: 'nowrap' }}>{shared.Title || 'Description'}</TableCell>
              <TableCell sx={{ fontWeight: 700, fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: 0.7, color: 'text.secondary', py: 1.5, px: 2, whiteSpace: 'nowrap' }}>{shared.ActionType || 'Type'}</TableCell>
              <TableCell sx={{ fontWeight: 700, fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: 0.7, color: 'text.secondary', py: 1.5, px: 2, whiteSpace: 'nowrap' }}>{shared.AssignedTo || 'Assigned User'}</TableCell>
              <TableCell sx={{ fontWeight: 700, fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: 0.7, color: 'text.secondary', py: 1.5, px: 2, whiteSpace: 'nowrap' }}>{shared.AssignedDepartment || 'Assigned Department'}</TableCell>
              <TableCell sx={{ fontWeight: 700, fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: 0.7, color: 'text.secondary', py: 1.5, px: 2, whiteSpace: 'nowrap' }}>{shared.DueDate || 'Due Date'}</TableCell>
              <TableCell sx={{ fontWeight: 700, fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: 0.7, color: 'text.secondary', py: 1.5, px: 2, whiteSpace: 'nowrap' }}>{shared.Priority === 'PRIORITY' ? locale === 'ar' ? 'الأولوية' : 'Priority' : shared.Priority || 'Priority'}</TableCell>
              <TableCell sx={{ fontWeight: 700, fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: 0.7, color: 'text.secondary', py: 1.5, px: 2, whiteSpace: 'nowrap' }}>{shared.Status || 'Status'}</TableCell>
              <TableCell sx={{ fontWeight: 700, fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: 0.7, color: 'text.secondary', py: 1.5, px: 2, whiteSpace: 'nowrap', width: 120, textAlign: 'center', position: 'sticky', right: 0, zIndex: 2, bgcolor: 'customColors.tableHeaderBg' }} align='center'>{shared.Actions || 'Actions'}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {items.map((action: CorrectiveAction) => (
              <TableRow key={action.id} hover sx={{ '&:last-child td': { border: 0 }, transition: 'background-color 0.15s' }}>
                <TableCell sx={{ py: 2, px: 2, verticalAlign: 'top', position: 'sticky', left: 0, zIndex: 1, bgcolor: 'background.paper' }}>
                  <Typography variant='body2' fontWeight={700} color='primary.main' sx={{ fontFamily: 'monospace', whiteSpace: 'nowrap' }}>
                    {action.actionNumber}
                  </Typography>
                </TableCell>
                <TableCell sx={{ py: 2, px: 2, verticalAlign: 'top', whiteSpace: 'nowrap' }}>
                  <Typography variant='body2' fontWeight={600} sx={{ fontFamily: 'monospace' }}>
                    {action.incidentNumber || '-'}
                  </Typography>
                </TableCell>
                <TableCell sx={{ py: 2, px: 2, verticalAlign: 'top', whiteSpace: 'nowrap' }}>
                  <Typography variant='body2' fontWeight={600} sx={{ fontFamily: 'monospace' }}>
                    {action.investigationNumber || '-'}
                  </Typography>
                </TableCell>
                <TableCell sx={{ py: 2, px: 2, verticalAlign: 'top' }}>
                  <Typography variant='body2' sx={{ whiteSpace: 'normal', wordBreak: 'break-word', maxWidth: 260, lineHeight: 1.4 }}>
                    {locale === 'ar' ? action.descriptionAr : action.description}
                  </Typography>
                </TableCell>
                <TableCell sx={{ py: 2, px: 2, verticalAlign: 'top', whiteSpace: 'nowrap' }}>
                  <Typography variant='body2' color='text.secondary' sx={{ fontWeight: 500 }}>
                    {action.actionTypeName}
                  </Typography>
                </TableCell>
                <TableCell sx={{ py: 2, px: 2, verticalAlign: 'top' }}>
                  <Typography variant='body2' fontWeight={600} sx={{ lineHeight: 1.3 }}>
                    {action.assignedToUserName || '-'}
                  </Typography>
                </TableCell>
                <TableCell sx={{ py: 2, px: 2, verticalAlign: 'top' }}>
                  <Typography variant='body2' fontWeight={600} sx={{ lineHeight: 1.3 }}>
                    {action.assignedToDepartmentName || '-'}
                  </Typography>
                </TableCell>
                <TableCell sx={{ py: 2, px: 2, verticalAlign: 'top', whiteSpace: 'nowrap' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <i className='ri-calendar-line' style={{ fontSize: 12, opacity: 0.5 }} />
                    <Typography variant='body2'>
                      {new Date(action.dueDate).toLocaleDateString(locale === 'ar' ? 'ar-SA' : 'en-US')}
                    </Typography>
                  </Box>
                </TableCell>
                <TableCell sx={{ py: 2, px: 2, verticalAlign: 'top' }}>
                  <Chip
                    label={getPriorityLocalName(action.priority, locale as string)}
                    size='small'
                    variant='tonal'
                    sx={{
                      fontWeight: 600,
                      borderRadius: '6px',
                      bgcolor: `${getPriorityColor(action.priority)}22`,
                      color: getPriorityColor(action.priority),
                      border: `1px solid ${getPriorityColor(action.priority)}44`
                    }}
                  />
                </TableCell>
                <TableCell sx={{ py: 2, px: 2, verticalAlign: 'top' }}>
                  <Chip
                    label={action.statusName}
                    size='small'
                    variant='tonal'
                    sx={{
                      fontWeight: 600,
                      borderRadius: '6px',
                      bgcolor: `${getStatusColor(action.status)}22`,
                      color: getStatusColor(action.status),
                      border: `1px solid ${getStatusColor(action.status)}44`
                    }}
                  />
                </TableCell>
                <TableCell sx={{ py: 2, px: 2, verticalAlign: 'top', position: 'sticky', right: 0, zIndex: 1, bgcolor: 'background.paper' }} align='center' onClick={e => e.stopPropagation()}>
                  <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'center', alignItems: 'center' }}>
                    {[0, 1].includes(action.status) &&
                      (session?.user?.id === action.assignedToUserId ||
                        (session?.user as any)?.departmentId === action.assignedToDepartmentId ||
                        hasPermission(PERMISSIONS.CORRECTIVE_ACTIONS.EDIT)) && (
                        <Tooltip title={shared.StartTask || 'Start Task'} arrow>
                          <IconButton size='small' onClick={() => onStartTask(action)} sx={{ color: 'info.main' }}>
                            <i className='ri-play-line' style={{ fontSize: 16 }} />
                          </IconButton>
                        </Tooltip>
                      )}

                    {[0, 1, 2, 5].includes(action.status) &&
                      (session?.user?.id === action.assignedToUserId ||
                        (session?.user as any)?.departmentId === action.assignedToDepartmentId ||
                        hasPermission(PERMISSIONS.CORRECTIVE_ACTIONS.EDIT)) && (
                        <Tooltip title={shared.CompleteTask || 'Complete Task'} arrow>
                          <IconButton size='small' onClick={() => onComplete(action)} sx={{ color: 'success.main' }}>
                            <i className='ri-check-double-line' style={{ fontSize: 16 }} />
                          </IconButton>
                        </Tooltip>
                      )}

                    {action.status === 3 && hasPermission(PERMISSIONS.CORRECTIVE_ACTIONS.EDIT) && (
                      <>
                        <Tooltip title={shared.Approve || 'Approve'} arrow>
                          <IconButton size='small' onClick={() => onApprove(action)} sx={{ color: 'primary.main' }}>
                            <i className='ri-thumb-up-line' style={{ fontSize: 16 }} />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title={shared.Reject || 'Reject'} arrow>
                          <IconButton size='small' onClick={() => onReject(action)} sx={{ color: 'error.main' }}>
                            <i className='ri-thumb-down-line' style={{ fontSize: 16 }} />
                          </IconButton>
                        </Tooltip>
                      </>
                    )}

                    <Tooltip title={shared.Attachments || 'Attachments'} arrow>
                      <IconButton size='small' onClick={() => onAttachments(action)} sx={{ color: 'text.secondary' }}>
                        <i className='ri-attachment-line' style={{ fontSize: 16 }} />
                      </IconButton>
                    </Tooltip>

                    {[0, 1, 2, 5].includes(action.status) && hasPermission(PERMISSIONS.CORRECTIVE_ACTIONS.DELETE) && (
                      <Tooltip title={shared.Delete || 'Delete'} arrow>
                        <IconButton size='small' onClick={() => onDelete(action)} sx={{ color: 'error.main' }}>
                          <i className='ri-delete-bin-line' style={{ fontSize: 16 }} />
                        </IconButton>
                      </Tooltip>
                    )}
                  </Box>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      <Divider />
      <TablePagination
        component='div'
        count={totalCount}
        page={page}
        onPageChange={(_, newPage) => onPageChange(newPage)}
        rowsPerPage={pageSize}
        onRowsPerPageChange={e => onPageSizeChange(parseInt(e.target.value, 10))}
        rowsPerPageOptions={[5, 10, 25, 50]}
        labelRowsPerPage={shared.RowsPerPage || 'Rows per page:'}
        labelDisplayedRows={({ from, to, count }) => `${from}-${to} ${shared.Of || 'of'} ${count}`}
        sx={{ borderTop: 0 }}
      />
    </>
  )
}
