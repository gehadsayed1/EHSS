'use client'

/**
 * RiskTable — presentational table.
 *
 * Receives rows and callbacks as props.
 * Owns zero state — no fetching, no modals, no dialogs.
 * All interactions are surfaced via callbacks to the container.
 */

import {
  Box,
  Typography,
  IconButton,
  Tooltip,
  CircularProgress,
  TablePagination,
  Chip,
  Avatar,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Card,
  Divider,
  Select,
  MenuItem
} from '@mui/material'
import type { RiskListItemDTO } from '@/services/riskService'
import { getRiskLifecycleStatus } from '@/utils/riskLifecycle'
import { useRiskTranslations } from '@/hooks/useRiskTranslations'
import { useDictionary } from '@/contexts/DictionaryContext'

type Props = {
  rows: RiskListItemDTO[]
  totalRows: number
  page: number
  pageSize: number
  editLoadingId: string | null
  statusUpdatingId: string | null
  statuses: { status: number; statusName: string }[]
  onRowClick: (id: string) => void
  onEdit: (risk: RiskListItemDTO) => void
  onDelete: (risk: RiskListItemDTO) => void
  onStatusChange: (risk: RiskListItemDTO, newStatus: number) => void
  onPageChange: (page: number) => void
  onPageSizeChange: (size: number) => void
}

const RiskTable = ({
  rows,
  totalRows,
  page,
  pageSize,
  editLoadingId,
  statusUpdatingId,
  statuses,
  onRowClick,
  onEdit,
  onDelete,
  onStatusChange,
  onPageChange,
  onPageSizeChange
}: Props) => {
  const t = useRiskTranslations()
  const dictionary = useDictionary()

  return (
    <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', overflow: 'hidden', borderRadius: '14px' }}>
      <Box sx={{ overflowX: 'auto' }}>
        <TableContainer component={Paper} elevation={0} sx={{ minWidth: 900 }}>
          <Table sx={{ tableLayout: 'fixed' }}>
          <TableHead>
            <TableRow sx={{ bgcolor: 'customColors.tableHeaderBg' }}>
              {[
                { key: 'risk', label: t?.table?.columns?.risk },
                { key: 'scope', label: t?.table?.columns?.scope },
                { key: 'hazard', label: t?.table?.columns?.hazard },
                { key: 'owner', label: t?.table?.columns?.owner },
                { key: 'status', label: t?.table?.columns?.status },
                { key: 'created', label: t?.table?.columns?.created }
              ].map((col, index) => (
                <TableCell
                  key={col.key}
                  sx={{ 
                    fontWeight: 600, fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: 0.5, py: 1.75,
                    ...(index === 0 && { position: 'sticky', left: 0, zIndex: 1, bgcolor: 'customColors.tableHeaderBg', borderRight: '1px solid', borderColor: 'divider' })
                  }}
                >
                  {col.label}
                </TableCell>
              ))}
              <TableCell
                align='center'
                sx={{
                  fontWeight: 600,
                  fontSize: '0.8rem',
                  textTransform: 'uppercase',
                  letterSpacing: 0.5,
                  py: 1.75,
                  width: 100,
                  position: 'sticky',
                  right: 0,
                  zIndex: 1,
                  bgcolor: 'customColors.tableHeaderBg',
                  borderLeft: '1px solid',
                  borderColor: 'divider'
                }}
              >
                {t?.table?.columns?.action}
              </TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {rows.map(risk => {
              const lifecycle = getRiskLifecycleStatus(risk)
              return (
                <TableRow
                  key={risk.id}
                  hover
                  onClick={() => onRowClick(risk.id)}
                  sx={{ cursor: 'pointer', '&:last-child td': { border: 0 }, transition: 'background-color 0.15s' }}
                >
                  {/* Risk number + title */}
                  <TableCell sx={{ py: 2, minWidth: 280, width: 280, position: 'sticky', left: 0, zIndex: 1, bgcolor: 'background.paper', borderRight: '1px solid', borderColor: 'divider' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mb: 0.25 }}>
                      <i
                        className='ri-error-warning-line'
                        style={{ fontSize: 13, color: 'var(--mui-palette-primary-main)', opacity: 0.8 }}
                      />
                      <Typography
                        variant='caption'
                        color='primary.main'
                        fontWeight={700}
                        sx={{ fontFamily: 'monospace' }}
                      >
                        {risk.riskNumber}
                      </Typography>
                    </Box>
                    <Typography variant='body2' fontWeight={600} noWrap>
                      {risk.title}
                    </Typography>
                    {risk.titleAr && (
                      <Typography variant='caption' color='text.secondary' dir='rtl' display='block' noWrap>
                        {risk.titleAr}
                      </Typography>
                    )}
                  </TableCell>

                  {/* Scope */}
                  <TableCell sx={{ py: 2, minWidth: 160, width: 160 }}>
                    {risk.locationName && (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mb: 0.5 }}>
                        <i className='ri-map-pin-line' style={{ fontSize: 13, opacity: 0.5 }} />
                        <Typography variant='body2' color='text.secondary' noWrap>
                          {risk.locationName}
                        </Typography>
                      </Box>
                    )}
                    {risk.departmentName && (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                        <i className='ri-building-line' style={{ fontSize: 13, opacity: 0.5 }} />
                        <Typography variant='body2' color='text.secondary' noWrap>
                          {risk.departmentName}
                        </Typography>
                      </Box>
                    )}
                    {!risk.locationName && !risk.departmentName && (
                      <Typography variant='body2' color='text.disabled'>
                        —
                      </Typography>
                    )}
                  </TableCell>

                  {/* Hazard icon */}
                  <TableCell sx={{ py: 2, minWidth: 120, width: 120 }}>
                    {risk.hazardIconUrl ? (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                        <Avatar src={risk.hazardIconUrl} alt={risk.hazardIcon} sx={{ width: 32, height: 32 }} />
                        {risk.hazardIcon && (
                          <Typography variant='caption' color='text.secondary' noWrap sx={{ maxWidth: 100 }}>
                            {risk.hazardIcon}
                          </Typography>
                        )}
                      </Box>
                    ) : risk.hazardIcon ? (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                        <Box
                          sx={{
                            width: 28,
                            height: 28,
                            borderRadius: '8px',
                            bgcolor: 'warning.lighter',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0
                          }}
                        >
                          <i
                            className='ri-alert-line'
                            style={{ fontSize: 14, color: 'var(--mui-palette-warning-main)' }}
                          />
                        </Box>
                        <Typography variant='caption' color='text.secondary' noWrap sx={{ maxWidth: 100 }}>
                          {risk.hazardIcon}
                        </Typography>
                      </Box>
                    ) : (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <i className='ri-alert-line' style={{ fontSize: 14, opacity: 0.25 }} />
                        <Typography variant='body2' color='text.disabled'>
                          —
                        </Typography>
                      </Box>
                    )}
                  </TableCell>

                  {/* Owner */}
                  <TableCell sx={{ py: 2, minWidth: 140, width: 140 }}>
                    {risk.responsibleDepartmentName ? (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                        <i className='ri-building-line' style={{ fontSize: 13, opacity: 0.5 }} />
                        <Typography variant='body2' noWrap>
                          {risk.responsibleDepartmentName}
                        </Typography>
                      </Box>
                    ) : (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                        <i className='ri-user-line' style={{ fontSize: 13, opacity: 0.5 }} />
                        <Typography variant='body2' noWrap>
                          {risk.riskOwnerName || '—'}
                        </Typography>
                      </Box>
                    )}
                  </TableCell>

                  {/* Status inline select */}
                  <TableCell sx={{ py: 2, minWidth: 120, width: 120 }} onClick={e => e.stopPropagation()}>
                    <Select
                      size='small'
                      value={lifecycle.status}
                      disabled={statusUpdatingId === risk.id}
                      onChange={e => onStatusChange(risk, Number(e.target.value))}
                      renderValue={() => (
                        <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75 }}>
                          {statusUpdatingId === risk.id ? (
                            <CircularProgress size={12} />
                          ) : (
                            <span style={{ fontSize: 12, lineHeight: 1 }}>{lifecycle.statusColor}</span>
                          )}
                          <Typography variant='caption' fontWeight={600} sx={{ whiteSpace: 'nowrap' }}>
                            {lifecycle.statusName}
                          </Typography>
                        </Box>
                      )}
                      sx={{
                        borderRadius: '100px',
                        bgcolor: 'action.selected',
                        border: '1px solid',
                        borderColor: 'divider',
                        '& .MuiOutlinedInput-notchedOutline': { border: 'none' },
                        '& .MuiSelect-select': { py: 0.5, px: 1.25 },
                        fontSize: '0.75rem',
                        minWidth: 120
                      }}
                    >
                      {statuses.map(s => (
                        <MenuItem key={s.status} value={s.status}>
                          <Typography variant='caption' fontWeight={600}>
                            {s.statusName}
                          </Typography>
                        </MenuItem>
                      ))}
                    </Select>
                  </TableCell>

                  {/* Created */}
                  <TableCell sx={{ py: 2, minWidth: 140, width: 140 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mb: 0.25 }}>
                      <i className='ri-calendar-line' style={{ fontSize: 13, opacity: 0.5 }} />
                      <Typography variant='body2'>{new Date(risk.createdAt).toLocaleDateString()}</Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                      <i className='ri-user-line' style={{ fontSize: 13, opacity: 0.5 }} />
                      <Typography variant='caption' color='text.disabled'>
                        {risk.createdByName}
                      </Typography>
                    </Box>
                  </TableCell>

                  {/* Actions */}
                  <TableCell align='center' sx={{ py: 2, width: 100, position: 'sticky', right: 0, zIndex: 1, bgcolor: 'background.paper', borderLeft: '1px solid', borderColor: 'divider' }} onClick={e => e.stopPropagation()}>
                    <Box sx={{ display: 'flex', justifyContent: 'center', gap: 0.5 }}>
                      <Tooltip title={t?.table?.actions?.view} arrow>
                        <IconButton size='small' onClick={() => onRowClick(risk.id)} sx={{ color: 'primary.main' }}>
                          <i className='ri-eye-line' style={{ fontSize: 16 }} />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title={t?.table?.actions?.edit} arrow>
                        <IconButton
                          size='small'
                          onClick={() => onEdit(risk)}
                          disabled={editLoadingId === risk.id}
                          sx={{ color: 'warning.main' }}
                        >
                          {editLoadingId === risk.id ? (
                            <CircularProgress size={14} color='inherit' />
                          ) : (
                            <i className='ri-edit-line' style={{ fontSize: 16 }} />
                          )}
                        </IconButton>
                      </Tooltip>
                      <Tooltip title={t?.table?.actions?.delete} arrow>
                        <IconButton size='small' onClick={() => onDelete(risk)} sx={{ color: 'error.main' }}>
                          <i className='ri-delete-bin-line' style={{ fontSize: 16 }} />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </TableContainer>
        </Box>

      <Divider />

      <TablePagination
        component='div'
        count={totalRows}
        page={page}
        onPageChange={(_, p) => onPageChange(p)}
        rowsPerPage={pageSize}
        onRowsPerPageChange={e => onPageSizeChange(Number(e.target.value))}
        rowsPerPageOptions={[5, 10, 25, 50]}
        labelRowsPerPage={dictionary['shared']?.Rows_Per_Page}
        labelDisplayedRows={({ from, to, count }) => `${from}-${to} ${dictionary['shared']?.of} ${count}`}
        sx={{ borderTop: 0 }}
      />
    </Card>
  )
}

export default RiskTable
