'use client'

/**
 * NioshTable.tsx
 *
 * Presentational table for NIOSH analyses.
 * Receives rows and callbacks as props — owns zero state.
 *
 * Uses REAL API field names from NioshListItemDTO:
 *   li            → Lifting Index
 *   rwL_Kg        → Recommended Weight Limit in kg (API field name)
 *   lRiskStatus   → 1=Acceptable, 2=ModerateRisk, 3=HighRisk
 *   riskStatusName → null in API — derive label from lRiskStatus
 *   analystName   → Analyst display name (API field name)
 *   locationName  → Location string
 */

import { useParams } from 'next/navigation'

import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'
import CircularProgress from '@mui/material/CircularProgress'
import TablePagination from '@mui/material/TablePagination'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import Chip from '@mui/material/Chip'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import Paper from '@mui/material/Paper'
import Card from '@mui/material/Card'
import Divider from '@mui/material/Divider'

import { useDictionary } from '@/contexts/DictionaryContext'
import type { NioshListItemDTO } from '@/services/nioshService'

// ─── Risk chip helpers — keyed on lRiskStatus (1|2|3) ────────────────────────

function getRiskChipColor(lRiskStatus: number | null | undefined): 'success' | 'warning' | 'error' | 'default' {
  if (lRiskStatus === 1) return 'success'
  if (lRiskStatus === 2) return 'warning'
  if (lRiskStatus === 3) return 'error'
  
return 'default'
}

function getRiskIcon(lRiskStatus: number | null | undefined): string {
  if (lRiskStatus === 1) return 'ri-checkbox-circle-fill'
  if (lRiskStatus === 2) return 'ri-alert-fill'
  if (lRiskStatus === 3) return 'ri-error-warning-fill'
  
return 'ri-question-line'
}

/** Safe toFixed — returns '—' when value is null/undefined/NaN */
function safeFixed(value: number | null | undefined, decimals: number): string {
  if (value == null || isNaN(value)) return '—'
  
return value.toFixed(decimals)
}

/** LI color — derived from the numeric value */
function getLiColor(li: number | null | undefined): string {
  if (li == null) return 'text.disabled'
  if (li < 1) return 'success.main'
  if (li <= 3) return 'warning.main'
  
return 'error.main'
}

// ─── Props ────────────────────────────────────────────────────────────────────

type Props = {
  rows: NioshListItemDTO[]
  totalRows: number
  page: number
  pageSize: number
  deleteLoadingId: string | null
  onView: (analysis: NioshListItemDTO) => void
  onDelete: (analysis: NioshListItemDTO) => void
  onPageChange: (page: number) => void
  onPageSizeChange: (size: number) => void
}

// ─── Component ────────────────────────────────────────────────────────────────

const NioshTable = ({
  rows,
  totalRows,
  page,
  pageSize,
  deleteLoadingId,
  onView,
  onDelete,
  onPageChange,
  onPageSizeChange
}: Props) => {
  const { lang } = useParams()
  const isAr = (Array.isArray(lang) ? lang[0] : lang) === 'ar'
  const dict = useDictionary()
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const t = (dict as any)?.niosh
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const shared = (dict as any)?.shared

  const columns = [
    { key: 'task', label: t?.table?.columns?.taskName ?? 'Task Name' },
    { key: 'analyst', label: t?.table?.columns?.analyst ?? 'Analyst' },
    { key: 'department', label: t?.table?.columns?.department ?? 'Department' },
    { key: 'riskLevel', label: t?.table?.columns?.riskLevel ?? 'Risk Level' },
    { key: 'li', label: t?.table?.columns?.liftingIndex ?? 'LI' },
    { key: 'rwl', label: t?.table?.columns?.rwl ?? 'RWL (kg)' },
    { key: 'date', label: t?.table?.columns?.date ?? 'Date' }
  ]

  return (
    <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', overflow: 'hidden', borderRadius: '14px' }}>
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
            {rows.map(analysis => {
              const chipColor = getRiskChipColor(analysis.lRiskStatus)
              const riskIcon = getRiskIcon(analysis.lRiskStatus)

              return (
                <TableRow
                  key={analysis.id}
                  hover
                  sx={{ '&:last-child td': { border: 0 }, transition: 'background-color 0.15s' }}
                >
                  {/* Task Name */}
                  <TableCell
                    sx={{
                      py: 2,
                      px: 2,
                      minWidth: 220,
                      verticalAlign: 'top',
                      position: 'sticky',
                      left: 0,
                      zIndex: 1,
                      bgcolor: 'background.paper',
                      borderRight: '1px solid',
                      borderColor: 'divider'
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mb: 0.25 }}>
                      <i
                        className='ri-bar-chart-line'
                        style={{ fontSize: 13, color: 'var(--mui-palette-primary-main)', opacity: 0.8 }}
                      />
                      <Typography variant='body2' fontWeight={600} sx={{ wordBreak: 'break-word' }}>
                        {analysis.taskName}
                      </Typography>
                    </Box>
                    {analysis.locationName && (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.25 }}>
                        <i className='ri-map-pin-line' style={{ fontSize: 11, opacity: 0.45 }} />
                        <Typography variant='caption' color='text.secondary'>
                          {analysis.locationName}
                        </Typography>
                      </Box>
                    )}
                  </TableCell>

                  {/* Analyst — locale-aware name */}
                  <TableCell sx={{ py: 2, px: 2, minWidth: 150, verticalAlign: 'top' }}>
                    {analysis.analystName ? (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                        <i className='ri-user-star-line' style={{ fontSize: 13, opacity: 0.5 }} />
                        <Typography variant='body2' color='text.secondary'>
                          {isAr && analysis.analystNameAr ? analysis.analystNameAr : analysis.analystName}
                        </Typography>
                      </Box>
                    ) : (
                      <Typography variant='body2' color='text.disabled'>
                        —
                      </Typography>
                    )}
                  </TableCell>

                  {/* Department — locale-aware name */}
                  <TableCell sx={{ py: 2, px: 2, minWidth: 150, verticalAlign: 'top' }}>
                    {analysis.departmentName ? (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                        <i className='ri-building-line' style={{ fontSize: 13, opacity: 0.5 }} />
                        <Typography variant='body2' color='text.secondary'>
                          {isAr && analysis.departmentNameAr ? analysis.departmentNameAr : analysis.departmentName}
                        </Typography>
                      </Box>
                    ) : (
                      <Typography variant='body2' color='text.disabled'>
                        —
                      </Typography>
                    )}
                  </TableCell>

                  {/* Risk Level — riskStatusName is null in API; derive from lRiskStatus */}
                  <TableCell sx={{ py: 2, px: 2, minWidth: 140, verticalAlign: 'top' }}>
                    <Chip
                      label={
                        analysis.riskStatusName ??
                        (analysis.lRiskStatus === 1
                          ? (t?.enums?.riskStatus?.['1'] ?? 'Acceptable')
                          : analysis.lRiskStatus === 2
                            ? (t?.enums?.riskStatus?.['2'] ?? 'Moderate Risk')
                            : analysis.lRiskStatus === 3
                              ? (t?.enums?.riskStatus?.['3'] ?? 'High Risk')
                              : '—')
                      }
                      color={chipColor}
                      size='small'
                      icon={<i className={riskIcon} style={{ fontSize: 12 }} />}
                      sx={{ fontWeight: 600, fontSize: '0.75rem' }}
                    />
                  </TableCell>

                  {/* Lifting Index — API field: "li" */}
                  <TableCell sx={{ py: 2, px: 2, minWidth: 80, verticalAlign: 'top' }}>
                    <Typography variant='body2' fontWeight={700} color={getLiColor(analysis.li)}>
                      {safeFixed(analysis.li, 2)}
                    </Typography>
                  </TableCell>

                  {/* RWL — API field: "rwL_Kg" (not "rwl") */}
                  <TableCell sx={{ py: 2, px: 2, minWidth: 90, verticalAlign: 'top' }}>
                    <Typography variant='body2' color='text.secondary'>
                      {safeFixed(analysis.rwL_Kg, 2)}
                    </Typography>
                  </TableCell>

                  {/* Date — locale-aware */}
                  <TableCell sx={{ py: 2, px: 2, minWidth: 130, verticalAlign: 'top' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                      <i className='ri-calendar-line' style={{ fontSize: 13, opacity: 0.5 }} />
                      <Typography variant='body2'>
                        {new Date(analysis.createdAt).toLocaleDateString(isAr ? 'ar-EG' : 'en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                      </Typography>
                    </Box>
                  </TableCell>

                  {/* Actions */}
                  <TableCell
                    align='center'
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
                    <Box sx={{ display: 'flex', justifyContent: 'center', gap: 0.5 }}>
                      <Tooltip title={t?.table?.actions?.view ?? 'View'} arrow>
                        <IconButton size='small' onClick={() => onView(analysis)} sx={{ color: 'primary.main' }}>
                          <i className='ri-eye-line' style={{ fontSize: 16 }} />
                        </IconButton>
                      </Tooltip>
                      <PermissionGate permission={PERMISSIONS.NIOSH.DELETE}>
                        <Tooltip title={t?.table?.actions?.delete ?? 'Delete'} arrow>
                          <IconButton size='small' onClick={() => onDelete(analysis)} disabled={deleteLoadingId === String(analysis.id)} sx={{ color: 'error.main' }}>
                            {deleteLoadingId === String(analysis.id) ? <CircularProgress size={14} color='inherit' /> : <i className='ri-delete-bin-line' style={{ fontSize: 16 }} />}
                          </IconButton>
                        </Tooltip>
                      </PermissionGate>
                    </Box>
                  </TableCell>
                </TableRow>
              )
            })}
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
        rowsPerPageOptions={[5, 10, 25, 50]}
        labelRowsPerPage={shared?.Rows_Per_Page ?? 'Rows per page:'}
        labelDisplayedRows={({ from, to, count }) => `${from}-${to} ${shared?.of ?? 'of'} ${count}`}
        sx={{ borderTop: 0 }}
      />
    </Card>
  )
}

export default NioshTable
