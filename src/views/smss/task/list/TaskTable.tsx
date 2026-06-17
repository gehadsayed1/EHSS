'use client'

import { useId } from 'react'

import Link from 'next/link'
import { useParams } from 'next/navigation'

import {
  Box, Typography, IconButton, Tooltip, Skeleton, Chip,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Paper, Card, Divider, TablePagination
} from '@mui/material'

import type { TaskListItemDTO, PerformanceRating } from '@/server/queries/taskQueries'
import { PERFORMANCE_RATING_CONFIG } from '@/server/queries/taskQueries'
import TaskStatusBadge from './TaskStatusBadge'
import TaskSourceBadge from './TaskSourceBadge'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import { useTaskTranslations } from '@/hooks/useTaskTranslations'

interface Props {
  data: TaskListItemDTO[]
  loading: boolean
  error: string | null
  pagination: { pageIndex: number; pageSize: number }
  totalCount: number
  langValue: string
  onPageChange: (page: number) => void
  onPageSizeChange: (size: number) => void
  onEdit?: (task: TaskListItemDTO) => void
  onDelete?: (task: TaskListItemDTO) => void
}

const TaskTable = ({
  data, loading, error, pagination, totalCount, langValue,
  onPageChange, onPageSizeChange, onEdit, onDelete
}: Props) => {
  const { lang } = useParams()
  const isAr = (Array.isArray(lang) ? lang[0] : lang) === 'ar'
  const t = useTaskTranslations()
  const paginationLabelId = useId()
  const paginationSelectId = useId()

  const columns = [
    { key: 'taskNumber', label: t?.table?.columns?.taskNumber ?? '#' },
    { key: 'title', label: t?.table?.columns?.title ?? 'Title' },
    { key: 'source', label: t?.table?.columns?.source ?? 'Source' },
    { key: 'location', label: t?.table?.columns?.location ?? 'Location' },
    { key: 'assignedTo', label: t?.table?.columns?.assignedTo ?? 'Assigned To' },
    { key: 'status', label: t?.table?.columns?.status ?? 'Status' },
    { key: 'rating', label: t?.table?.columns?.rating ?? 'Rating' }
  ]

  return (
    <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', overflow: 'hidden', borderRadius: '14px' }}>
      <TableContainer component={Paper} elevation={0} sx={{ overflowX: 'auto', scrollbarWidth: 'thin' }}>
        <Table sx={{ tableLayout: 'auto', minWidth: 1050 }}>
          <TableHead>
            <TableRow sx={{ bgcolor: 'customColors.tableHeaderBg' }}>
              {columns.map((col, index) => (
                <TableCell
                  key={col.key}
                  sx={{
                    fontWeight: 700, fontSize: '0.72rem', textTransform: 'uppercase',
                    letterSpacing: 0.7, color: 'text.secondary', py: 1.5, px: 2,
                    whiteSpace: 'nowrap',
                    ...(index === 0 && {
                      position: 'sticky', left: 0, zIndex: 1,
                      bgcolor: 'customColors.tableHeaderBg',
                      borderRight: '1px solid', borderColor: 'divider'
                    })
                  }}
                >
                  {col.label}
                </TableCell>
              ))}
              <TableCell
                align='center'
                sx={{
                  fontWeight: 700, fontSize: '0.72rem', textTransform: 'uppercase',
                  letterSpacing: 0.7, color: 'text.secondary', py: 1.5, px: 2,
                  whiteSpace: 'nowrap', width: 100,
                  position: 'sticky', right: 0, zIndex: 1,
                  bgcolor: 'customColors.tableHeaderBg',
                  borderLeft: '1px solid', borderColor: 'divider'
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
                    <i className='ri-error-warning-line' style={{ fontSize: 20, color: 'var(--mui-palette-error-main)' }} />
                    <Typography variant='body2' color='error.main' fontWeight={500}>{error}</Typography>
                  </Box>
                </TableCell>
              </TableRow>
            ) : data.length === 0 ? (
              <TableRow>
                <TableCell colSpan={columns.length + 1}>
                  <Box sx={{ textAlign: 'center', py: 6 }}>
                    <i className='ri-task-line' style={{ fontSize: 40, opacity: 0.2 }} />
                    <Typography variant='body2' color='text.secondary' sx={{ mt: 1 }}>
                      {t?.table?.empty ?? 'No tasks found'}
                    </Typography>
                  </Box>
                </TableCell>
              </TableRow>
            ) : (
              data.map(task => (
                <TableRow key={task.id} hover sx={{ cursor: 'pointer', '&:last-child td': { border: 0 } }}>
                  <TableCell sx={{ py: 2, px: 2, minWidth: 160, verticalAlign: 'top', position: 'sticky', left: 0, zIndex: 1, bgcolor: 'background.paper', borderRight: '1px solid', borderColor: 'divider' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                      <i className='ri-task-line' style={{ fontSize: 13, color: 'var(--mui-palette-info-main)', opacity: 0.8 }} />
                      <Typography variant='caption' color='info.dark' fontWeight={700} sx={{ fontFamily: 'monospace', whiteSpace: 'nowrap' }}>
                        {task.taskNumber}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell sx={{ py: 2, px: 2, minWidth: 180, verticalAlign: 'top' }}>
                    <Typography variant='body2' fontWeight={600} color='text.primary' sx={{ whiteSpace: 'pre-wrap', lineClamp: 2 }}>
                      {isAr ? task.titleAr || task.title : task.title}
                    </Typography>
                  </TableCell>
                  <TableCell sx={{ py: 2, px: 2, minWidth: 130, verticalAlign: 'top' }}>
                    <TaskSourceBadge source={task.source} size='small' />
                  </TableCell>
                  <TableCell sx={{ py: 2, px: 2, minWidth: 150, verticalAlign: 'top' }}>
                    <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 0.75 }}>
                      <i className='ri-map-pin-line' style={{ fontSize: 13, opacity: 0.5, marginTop: 2 }} />
                      <Typography variant='body2' color='text.primary'>
                        {isAr ? task.locationAr || task.location : task.location}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell sx={{ py: 2, px: 2, minWidth: 150, verticalAlign: 'top' }}>
                    {task.assignedToUserName || task.assignedToDepartmentName ? (
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                        {task.assignedToUserName && (
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                            <i className='ri-user-line' style={{ fontSize: 13, opacity: 0.5 }} />
                            <Typography variant='body2' fontWeight={600} color='text.primary'>
                              {task.assignedToUserName}
                            </Typography>
                          </Box>
                        )}
                        {task.assignedToDepartmentName && (
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                            <i className='ri-building-line' style={{ fontSize: 13, opacity: 0.5 }} />
                            <Typography variant='caption' color='text.secondary'>
                              {isAr ? task.assignedToDepartmentNameAr || task.assignedToDepartmentName : task.assignedToDepartmentName}
                            </Typography>
                          </Box>
                        )}
                      </Box>
                    ) : (
                      <Typography variant='body2' color='text.disabled'>{'\u2014'}</Typography>
                    )}
                  </TableCell>
                  <TableCell sx={{ py: 2, px: 2, minWidth: 110, verticalAlign: 'top' }}>
                    <TaskStatusBadge status={task.status} statusName={task.statusName} size='small' />
                  </TableCell>
                  <TableCell sx={{ py: 2, px: 2, minWidth: 130, verticalAlign: 'top' }}>
                    {task.rating !== null && task.rating !== undefined ? (
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.25 }}>
                        <Chip
                          size='small'
                          label={task.ratingStars || PERFORMANCE_RATING_CONFIG[task.rating as PerformanceRating]?.stars}
                          sx={{ fontWeight: 600, borderRadius: '6px', bgcolor: 'info.lighter', fontFamily: 'monospace', fontSize: '0.8rem', alignSelf: 'flex-start' }}
                        />
                        {task.approvedByName && (
                          <Typography variant='caption' color='text.secondary' sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.25 }}>
                            <i className='ri-user-line' style={{ fontSize: 11 }} />
                            {task.approvedByName}
                          </Typography>
                        )}
                      </Box>
                    ) : (
                      <Typography variant='body2' color='text.disabled'>{'\u2014'}</Typography>
                    )}
                  </TableCell>
                  <TableCell align='center' sx={{ py: 2, px: 1, width: 100, verticalAlign: 'top', position: 'sticky', right: 0, zIndex: 1, bgcolor: 'background.paper', borderLeft: '1px solid', borderColor: 'divider' }}
                    onClick={e => e.stopPropagation()}>
                    <Box sx={{ display: 'flex', justifyContent: 'center', gap: 0.5 }}>
                      <PermissionGate permission={PERMISSIONS.TASKS.VIEW}>
                        <Tooltip title={t?.common?.view ?? 'View'} arrow>
                          <Link href={`/${langValue}/task/${task.id}`}>
                            <IconButton size='small' sx={{ color: 'primary.main' }}>
                              <i className='ri-eye-line' style={{ fontSize: 16 }} />
                            </IconButton>
                          </Link>
                        </Tooltip>
                      </PermissionGate>
                      {onEdit && (
                        <PermissionGate permission={PERMISSIONS.TASKS.EDIT}>
                          <Tooltip title={t?.common?.edit ?? 'Edit'} arrow>
                            <IconButton size='small' sx={{ color: 'warning.main' }} onClick={() => onEdit(task)}>
                              <i className='ri-edit-line' style={{ fontSize: 16 }} />
                            </IconButton>
                          </Tooltip>
                        </PermissionGate>
                      )}
                      {onDelete && (
                        <PermissionGate permission={PERMISSIONS.TASKS.DELETE}>
                          <Tooltip title={t?.common?.delete ?? 'Delete'} arrow>
                            <IconButton size='small' sx={{ color: 'error.main' }} onClick={() => onDelete(task)}>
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
        labelDisplayedRows={({ from, to, count }) => `${from}-${to} ${t?.common?.of ?? 'of'} ${count}`}
        slotProps={{ select: { labelId: paginationLabelId, id: paginationSelectId } }}
        sx={{ borderTop: 0 }}
      />
    </Card>
  )
}

export default TaskTable
