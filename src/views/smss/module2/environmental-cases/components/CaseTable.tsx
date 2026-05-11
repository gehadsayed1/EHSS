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
  TablePagination,
  LinearProgress
} from '@mui/material'
import { useParams } from 'next/navigation'
import { useDictionary } from '@/contexts/DictionaryContext'
import type { CaseListItemDTO } from '@/services/operations-safety-services/environmental'
import CaseStatusBadge from './CaseStatusBadge'

interface CaseTableProps {
  data: CaseListItemDTO[]
  loading: boolean
  error: string | null
  pagination: { pageIndex: number; pageSize: number }
  totalCount: number
  langValue: string
  onDelete: (id: string, caseNumber: string) => void
  onPageChange: (page: number) => void
  onPageSizeChange: (size: number) => void
}

const CaseTable = ({
  data,
  loading,
  error,
  pagination,
  totalCount,
  langValue,
  onDelete,
  onPageChange,
  onPageSizeChange
}: CaseTableProps) => {
  const { lang } = useParams()
  const isAr = (Array.isArray(lang) ? lang[0] : lang) === 'ar'
  const dictionary = useDictionary()

  const columns = [
    { key: 'number', label: isAr ? 'رقم الحالة' : 'Case #' },
    { key: 'type', label: isAr ? 'النوع' : 'Type' },
    { key: 'location', label: isAr ? 'الموقع' : 'Location' },
    { key: 'specialist', label: isAr ? 'المختص' : 'Specialist' },
    { key: 'requirements', label: isAr ? 'المتطلبات' : 'Requirements' },
    { key: 'status', label: isAr ? 'الحالة' : 'Status' }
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
          scrollbarWidth: 'thin'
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
                  width: 100,
                  position: 'sticky',
                  right: 0,
                  zIndex: 1,
                  bgcolor: 'customColors.tableHeaderBg',
                  borderLeft: '1px solid',
                  borderColor: 'divider'
                }}
              >
                {isAr ? 'الإجراءات' : 'Actions'}
              </TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {loading ? (
              [...Array(pagination.pageSize)].map((_, i) => (
                <TableRow key={`sk-${i}`}>
                  {[...Array(7)].map((_, c) => (
                    <TableCell key={c}>
                      <Skeleton variant='text' animation='wave' height={24} width={c === 0 ? '80%' : '60%'} />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : error ? (
              <TableRow>
                <TableCell colSpan={7}>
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
                <TableCell colSpan={7}>
                  <Box sx={{ textAlign: 'center', py: 6 }}>
                    <i className='ri-leaf-line' style={{ fontSize: 40, opacity: 0.2 }} />
                    <Typography variant='body2' color='text.secondary' sx={{ mt: 1 }}>
                      {isAr ? 'لا توجد حالات بيئية' : 'No environmental cases found'}
                    </Typography>
                  </Box>
                </TableCell>
              </TableRow>
            ) : (
              data.map(c => {
                const approvalPct =
                  c.totalRequirements > 0 ? Math.round((c.approvedRequirements / c.totalRequirements) * 100) : 0

                return (
                  <TableRow
                    key={c.id}
                    hover
                    sx={{ cursor: 'pointer', '&:last-child td': { border: 0 }, transition: 'background-color 0.15s' }}
                  >
                    {/* Case number — sticky */}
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
                          className='ri-leaf-line'
                          style={{ fontSize: 13, color: 'var(--mui-palette-success-main)', opacity: 0.8 }}
                        />
                        <Typography
                          variant='caption'
                          color='success.dark'
                          fontWeight={700}
                          sx={{ fontFamily: 'monospace', whiteSpace: 'nowrap' }}
                        >
                          {c.caseNumber}
                        </Typography>
                      </Box>
                    </TableCell>

                    {/* Type */}
                    <TableCell sx={{ py: 2, px: 2, minWidth: 160, verticalAlign: 'top' }}>
                      <Typography variant='body2' fontWeight={600} color='text.primary'>
                        {isAr ? c.caseTypeNameAr : c.caseTypeName}
                      </Typography>
                      <Typography variant='caption' color='text.secondary'>
                        {isAr ? c.templateNameAr : c.templateName}
                      </Typography>
                    </TableCell>

                    {/* Location */}
                    <TableCell sx={{ py: 2, px: 2, minWidth: 150, verticalAlign: 'top' }}>
                      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 0.75 }}>
                        <i className='ri-map-pin-line' style={{ fontSize: 13, opacity: 0.5, marginTop: 2 }} />
                        <Typography variant='body2' color='text.primary'>
                          {isAr ? c.locationAr || c.location : c.location}
                        </Typography>
                      </Box>
                    </TableCell>

                    {/* Specialist */}
                    <TableCell sx={{ py: 2, px: 2, minWidth: 160, verticalAlign: 'top' }}>
                      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 0.75 }}>
                        <i
                          className='ri-user-star-line'
                          style={{ fontSize: 13, color: 'var(--mui-palette-primary-main)', opacity: 0.8, marginTop: 2 }}
                        />
                        <Typography variant='body2' fontWeight={600} color='text.primary'>
                          {isAr ? c.safetySpecialistNameAr : c.safetySpecialistName}
                        </Typography>
                      </Box>
                    </TableCell>

                    {/* Requirements progress */}
                    <TableCell sx={{ py: 2, px: 2, minWidth: 160, verticalAlign: 'top' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                        <Typography variant='caption' color='text.secondary'>
                          {c.approvedRequirements}/{c.totalRequirements}
                        </Typography>
                        <Typography variant='caption' color='text.disabled'>
                          {isAr ? 'معتمد' : 'approved'}
                        </Typography>
                      </Box>
                      <LinearProgress
                        variant='determinate'
                        value={approvalPct}
                        sx={{
                          height: 6,
                          borderRadius: 3,
                          bgcolor: 'action.hover',
                          '& .MuiLinearProgress-bar': {
                            borderRadius: 3,
                            bgcolor: approvalPct === 100 ? 'success.main' : 'primary.main'
                          }
                        }}
                      />
                    </TableCell>

                    {/* Status */}
                    <TableCell sx={{ py: 2, px: 2, minWidth: 110, verticalAlign: 'top' }}>
                      <CaseStatusBadge
                        status={c.status}
                        statusName={c.statusName}
                        statusNameAr={c.statusNameAr}
                        size='small'
                      />
                    </TableCell>

                    {/* Actions — sticky */}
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
                        <Tooltip title={isAr ? 'عرض' : 'View'} arrow>
                          <Link href={`/${langValue}/operations-safety/environmental-cases/${c.id}`}>
                            <IconButton size='small' sx={{ color: 'primary.main' }}>
                              <i className='ri-eye-line' style={{ fontSize: 16 }} />
                            </IconButton>
                          </Link>
                        </Tooltip>
                        {c.status !== 2 && (
                          <Tooltip title={isAr ? 'حذف' : 'Delete'} arrow>
                            <IconButton
                              size='small'
                              onClick={() => onDelete(c.id, c.caseNumber)}
                              sx={{ color: 'error.main' }}
                            >
                              <i className='ri-delete-bin-line' style={{ fontSize: 16 }} />
                            </IconButton>
                          </Tooltip>
                        )}
                      </Box>
                    </TableCell>
                  </TableRow>
                )
              })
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
        labelRowsPerPage={(dictionary as any)?.shared?.Rows_Per_Page || 'Rows per page'}
        labelDisplayedRows={({ from, to, count }) =>
          `${from}-${to} ${(dictionary as any)?.shared?.of || 'of'} ${count}`
        }
        sx={{ borderTop: 0 }}
      />
    </Card>
  )
}

export default CaseTable
