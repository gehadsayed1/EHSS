'use client'

/**
 * AuditLogTable — presentational table.
 *
 * Owns zero state. All data and callbacks come from the container.
 * Follows the exact same pattern as RiskTable.tsx.
 */

import {
  Box,
  Card,
  Chip,
  CircularProgress,
  Divider,
  IconButton,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TableSortLabel,
  Tooltip,
  Typography
} from '@mui/material'

import type { AuditLog } from '../types/auditLog.types'
import { useAuditLogTranslations } from '../hooks/useAuditLogTranslations'

// ─── Column definitions ───────────────────────────────────────────────────────
// Keys are language-agnostic — labels are resolved from translations at render time.
const COLUMN_KEYS = [
  { key: 'timestamp', sortable: true, minWidth: 160 },
  { key: 'user', sortable: true, minWidth: 160 },
  { key: 'action', sortable: true, minWidth: 130 },
  { key: 'entityName', sortable: true, minWidth: 140 },
  { key: 'entityId', sortable: false, minWidth: 120 },
  { key: 'ipAddress', sortable: false, minWidth: 130 },
  { key: 'isSuccess', sortable: true, minWidth: 100 }
] as const

type ColumnKey = (typeof COLUMN_KEYS)[number]['key']

type Props = {
  rows: AuditLog[]
  totalRows: number
  page: number // 0-based
  pageSize: number
  sortBy: string
  sortOrder: 'asc' | 'desc'
  isFetching: boolean
  onRowClick: (id: string) => void
  onPageChange: (page: number) => void
  onPageSizeChange: (size: number) => void
  onSortChange: (sortBy: string, sortOrder: 'asc' | 'desc') => void
}

const AuditLogTable = ({
  rows,
  totalRows,
  page,
  pageSize,
  sortBy,
  sortOrder,
  isFetching,
  onRowClick,
  onPageChange,
  onPageSizeChange,
  onSortChange
}: Props) => {
  const t = useAuditLogTranslations()

  // Map column keys to translated labels — resolved at render time, never stored in state
  const COLUMNS = [
    { key: 'timestamp', label: t.table.columns.timestamp, sortable: true, minWidth: 160 },
    { key: 'user', label: t.table.columns.user, sortable: true, minWidth: 160 },
    { key: 'action', label: t.table.columns.action, sortable: true, minWidth: 130 },
    { key: 'entityName', label: t.table.columns.entity, sortable: true, minWidth: 140 },
    { key: 'entityId', label: t.table.columns.entityId, sortable: false, minWidth: 120 },
    { key: 'ipAddress', label: t.table.columns.ipAddress, sortable: false, minWidth: 130 },
    { key: 'isSuccess', label: t.table.columns.status, sortable: true, minWidth: 100 }
  ] as const

  const handleSort = (key: string) => {
    if (sortBy === key) {
      onSortChange(key, sortOrder === 'asc' ? 'desc' : 'asc')
    } else {
      onSortChange(key, 'desc')
    }
  }

  return (
    <Card
      elevation={0}
      sx={{
        border: '1px solid',
        borderColor: 'divider',
        overflow: 'hidden',
        borderRadius: '14px',

        // Dim the table slightly while a background refetch is in progress
        opacity: isFetching ? 0.75 : 1,
        transition: 'opacity 0.2s'
      }}
    >
      <TableContainer
        component={Paper}
        elevation={0}
        sx={{
          overflowX: 'auto',
          '&::-webkit-scrollbar': { height: 6 },
          '&::-webkit-scrollbar-track': { bgcolor: 'transparent' },
          '&::-webkit-scrollbar-thumb': { bgcolor: 'divider', borderRadius: 3 },
          '&:hover::-webkit-scrollbar-thumb': { bgcolor: 'text.disabled' },
          scrollbarWidth: 'thin',
          scrollbarColor: 'var(--mui-palette-divider) transparent'
        }}
      >
        <Table sx={{ tableLayout: 'auto', minWidth: 900 }}>
          <TableHead>
            <TableRow sx={{ bgcolor: 'customColors.tableHeaderBg' }}>
              {COLUMNS.map(col => (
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
                    minWidth: col.minWidth
                  }}
                >
                  {col.sortable ? (
                    <TableSortLabel
                      active={sortBy === col.key}
                      direction={sortBy === col.key ? sortOrder : 'desc'}
                      onClick={() => handleSort(col.key)}
                      sx={{ fontSize: 'inherit', fontWeight: 'inherit', letterSpacing: 'inherit' }}
                    >
                      {col.label}
                    </TableSortLabel>
                  ) : (
                    col.label
                  )}
                </TableCell>
              ))}
              {/* Actions column */}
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
                  width: 80,
                  position: 'sticky',
                  right: 0,
                  zIndex: 1,
                  bgcolor: 'customColors.tableHeaderBg',
                  borderLeft: '1px solid',
                  borderColor: 'divider'
                }}
              >
                {t.table.columns.detail}
              </TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {rows.map(log => (
              <TableRow
                key={log.id}
                hover
                sx={{
                  cursor: 'pointer',
                  '&:last-child td': { border: 0 },
                  transition: 'background-color 0.15s',

                  // Highlight failed rows subtly
                  ...(!log.isSuccess && {
                    bgcolor: 'error.lighter',
                    '&:hover': { bgcolor: 'error.light' }
                  })
                }}
                onClick={() => onRowClick(log.id)}
              >
                {/* Timestamp */}
                <TableCell sx={{ py: 1.5, px: 2, whiteSpace: 'nowrap' }}>
                  <Typography variant='body2' fontFamily='monospace' fontSize='0.8rem'>
                    {new Date(log.timestamp).toLocaleString()}
                  </Typography>
                </TableCell>

                {/* User */}
                <TableCell sx={{ py: 1.5, px: 2, minWidth: 160 }}>
                  <Typography variant='body2' fontWeight={600}>
                    {log.userName}
                  </Typography>
                  <Typography variant='caption' color='text.disabled' fontFamily='monospace' display='block'>
                    {log.userId}
                  </Typography>
                </TableCell>

                {/* Action */}
                <TableCell sx={{ py: 1.5, px: 2 }}>
                  <Chip
                    size='small'
                    label={log.action}
                    variant='outlined'
                    sx={{
                      fontWeight: 600,
                      borderRadius: '6px',
                      fontFamily: 'monospace',
                      fontSize: '0.72rem'
                    }}
                  />
                </TableCell>

                {/* Entity Name */}
                <TableCell sx={{ py: 1.5, px: 2 }}>
                  <Typography variant='body2' fontWeight={600}>
                    {log.entityName}
                  </Typography>
                </TableCell>

                {/* Entity ID */}
                <TableCell sx={{ py: 1.5, px: 2 }}>
                  <Typography variant='caption' color='text.secondary' fontFamily='monospace'>
                    {log.entityId ?? '—'}
                  </Typography>
                </TableCell>

                {/* IP Address */}
                <TableCell sx={{ py: 1.5, px: 2 }}>
                  <Typography variant='caption' fontFamily='monospace' color='text.secondary'>
                    {log.ipAddress || '—'}
                  </Typography>
                </TableCell>

                {/* Status */}
                <TableCell sx={{ py: 1.5, px: 2 }}>
                  <Chip
                    size='small'
                    label={log.isSuccess ? 'Success' : 'Failed'}
                    color={log.isSuccess ? 'success' : 'error'}
                    variant='filled'
                    sx={{ fontWeight: 700, borderRadius: '6px', fontSize: '0.72rem' }}
                  />
                </TableCell>

                {/* Detail action */}
                <TableCell
                  align='center'
                  sx={{
                    py: 1.5,
                    px: 1,
                    width: 80,
                    position: 'sticky',
                    right: 0,
                    zIndex: 1,
                    bgcolor: 'background.paper',
                    borderLeft: '1px solid',
                    borderColor: 'divider'
                  }}
                  onClick={e => e.stopPropagation()}
                >
                  <Tooltip title={t.table.tooltips.viewDetail} arrow>
                    <IconButton size='small' onClick={() => onRowClick(log.id)} sx={{ color: 'primary.main' }}>
                      <i className='ri-eye-line' style={{ fontSize: 16 }} />
                    </IconButton>
                  </Tooltip>
                </TableCell>
              </TableRow>
            ))}

            {/* Loading overlay row */}
            {isFetching && rows.length === 0 && (
              <TableRow>
                <TableCell colSpan={COLUMNS.length + 1} align='center' sx={{ py: 8 }}>
                  <CircularProgress size={32} />
                </TableCell>
              </TableRow>
            )}

            {/* Empty state */}
            {!isFetching && rows.length === 0 && (
              <TableRow>
                <TableCell colSpan={COLUMNS.length + 1} align='center' sx={{ py: 8 }}>
                  <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
                    <i className='ri-file-search-line' style={{ fontSize: 40, opacity: 0.25 }} />
                    <Typography variant='body2' color='text.disabled'>
                      {t.table.empty}
                    </Typography>
                  </Box>
                </TableCell>
              </TableRow>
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
        rowsPerPageOptions={[10, 25, 50, 100]}
        labelDisplayedRows={({ from, to, count }) => `${from}–${to} of ${count.toLocaleString()}`}
        sx={{ borderTop: 0 }}
      />
    </Card>
  )
}

export default AuditLogTable
