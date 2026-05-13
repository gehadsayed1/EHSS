'use client'

import Link from 'next/link'

import { Box, Typography, IconButton, Tooltip, Skeleton, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Card, Divider, TablePagination } from '@mui/material'

import { useAuditTranslations } from '@/hooks/useAuditTranslations'
import { useLocale } from '@/app/[lang]/(modules)/operations-safety/_context/LocaleContext'
import type { AuditListItemDTO } from '@/services/operations-safety-services/audits/types'
import { useSSRSafeDate } from '@/utils/dateFormat'
import { useDictionary } from '@/contexts/DictionaryContext'

interface AuditTableProps {
  data: AuditListItemDTO[]
  loading: boolean
  error: string | null
  pagination: {
    pageIndex: number
    pageSize: number
  }
  totalCount: number
  langValue: string
  onEdit: (audit: AuditListItemDTO) => void
  onDelete: (id: string, number: string) => void
  onView: (audit: AuditListItemDTO) => void
  onPageChange: (page: number) => void
  onPageSizeChange: (size: number) => void
}

const AuditTable = ({
  data,
  loading,
  error,
  pagination,
  totalCount,
  langValue,
  onEdit,
  onDelete,
  onView,
  onPageChange,
  onPageSizeChange
}: AuditTableProps) => {
  const t = useAuditTranslations()
  const { formatDate, formatTime } = useSSRSafeDate()
  const dictionary = useDictionary()
  const locale = useLocale()
  const isAr = locale === 'ar'

  const getStatusColor = (statusName: string) => {
    switch (statusName?.toLowerCase()) {
      case 'closed': return 'text.secondary'
      case 'in progress': return 'info.main'
      case 'scheduled': return 'primary.main'
      case 'draft': return 'warning.main'
      case 'cancelled': return 'error.main'
      default: return 'text.secondary'
    }
  }

  const getStatusIcon = (statusName: string) => {
    switch (statusName?.toLowerCase()) {
      case 'closed': return 'ri-lock-fill'
      case 'in progress': return 'ri-loader-4-fill'
      case 'scheduled': return 'ri-calendar-event-fill'
      case 'draft': return 'ri-edit-2-fill'
      case 'cancelled': return 'ri-close-circle-fill'
      default: return 'ri-question-fill'
    }
  }

  return (
    <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', overflow: 'hidden', borderRadius: '14px' }}>
      <TableContainer
        component={Paper}
        elevation={0}
        sx={{
          overflowX: 'auto',
          scrollbarWidth: 'thin',
          scrollbarColor: 'var(--mui-palette-divider) transparent'
        }}
      >
        <Table sx={{ tableLayout: 'auto', minWidth: 1000 }}>
          <TableHead>
            <TableRow sx={{ bgcolor: 'customColors.tableHeaderBg' }}>
              {[
                { key: 'number', label: t?.table?.columns?.number || 'Number' },
                { key: 'type', label: t?.table?.columns?.type || 'Type' },
                { key: 'location', label: t?.table?.columns?.location || 'Location' },
                { key: 'department', label: (dictionary['navigation'] as any)?.labels?.department || 'Department' },
                { key: 'date', label: t?.table?.columns?.date || 'Date' },
                { key: 'status', label: t?.table?.columns?.status || 'Status' }
              ].map((col, index) => (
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
              <TableCell align='center' sx={{ fontWeight: 700, fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: 0.7, color: 'text.secondary', py: 1.5, px: 2, width: 120, position: 'sticky', right: 0, zIndex: 1, bgcolor: 'customColors.tableHeaderBg', borderLeft: '1px solid', borderColor: 'divider' }}>
                {t?.table?.columns?.actions || 'Actions'}
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              [...Array(pagination.pageSize)].map((_, index) => (
                <TableRow key={`skeleton-${index}`}>
                  {[...Array(7)].map((_, colIndex) => (
                    <TableCell key={`col-${colIndex}`}>
                      <Skeleton variant='text' animation='wave' height={24} />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : error ? (
              <TableRow><TableCell colSpan={7} align='center' sx={{ py: 4 }}><Typography color='error'>{error}</Typography></TableCell></TableRow>
            ) : data.length === 0 ? (
              <TableRow><TableCell colSpan={7} align='center' sx={{ py: 4 }}>{t?.table?.noAudits || 'No audits available'}</TableCell></TableRow>
            ) : (
              data.map((audit) => {
                const dateObj = new Date(audit.auditDate)
                const currentLocale = langValue === 'ar' ? 'ar-EG' : 'en-US'

                return (
                  <TableRow
                    key={audit.id}
                    hover
                    sx={{ cursor: 'pointer', '&:last-child td': { border: 0 } }}
                    onClick={() => onView(audit)}
                  >
                    <TableCell sx={{ py: 2, px: 2, position: 'sticky', left: 0, zIndex: 1, bgcolor: 'background.paper', borderRight: '1px solid', borderColor: 'divider' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                        <i className='ri-file-search-line' style={{ fontSize: 13, color: 'var(--mui-palette-primary-main)', opacity: 0.8 }} />
                        <Typography variant='caption' color='primary.main' fontWeight={700} sx={{ fontFamily: 'monospace' }}>
                          {audit.auditNumber}
                        </Typography>
                      </Box>
                    </TableCell>

                    <TableCell sx={{ py: 2, px: 2 }}>
                      <Typography color='text.primary' variant='body2' sx={{ fontWeight: 600 }}>
                        {isAr ? audit.templateNameAr : audit.templateName}
                      </Typography>
                    </TableCell>

                    <TableCell sx={{ py: 2, px: 2 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                        <i className='ri-map-pin-line' style={{ fontSize: 13, opacity: 0.5 }} />
                        <Typography variant='body2'>Location Placeholder</Typography>
                      </Box>
                    </TableCell>

                    <TableCell sx={{ py: 2, px: 2 }}>
                      <Typography variant='body2'>{isAr ? audit.departmentNameAr : audit.departmentName}</Typography>
                    </TableCell>

                    <TableCell sx={{ py: 2, px: 2 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mb: 0.25 }}>
                        <i className='ri-calendar-line' style={{ fontSize: 13, opacity: 0.5 }} />
                        <Typography variant='body2' sx={{ fontWeight: 600 }}>
                          {formatDate(dateObj, currentLocale, { day: 'numeric', month: 'short', year: 'numeric' })}
                        </Typography>
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                        <i className='ri-time-line' style={{ fontSize: 13, opacity: 0.5 }} />
                        <Typography variant='caption' color='text.secondary'>
                          {formatTime(dateObj, currentLocale, { hour: '2-digit', minute: '2-digit', hour12: true })}
                        </Typography>
                      </Box>
                    </TableCell>

                    <TableCell sx={{ py: 2, px: 2 }}>
                      <Box sx={{ color: getStatusColor(audit.statusName), display: 'inline-flex', alignItems: 'center', gap: 1, fontWeight: 600, fontSize: '0.75rem' }}>
                        <i className={getStatusIcon(audit.statusName)} style={{ fontSize: 14 }} />
                        {isAr ? audit.statusNameAr : audit.statusName}
                      </Box>
                    </TableCell>

                    <TableCell align='center' sx={{ py: 2, px: 1, position: 'sticky', right: 0, zIndex: 1, bgcolor: 'background.paper', borderLeft: '1px solid', borderColor: 'divider' }} onClick={e => e.stopPropagation()}>
                      <Box sx={{ display: 'flex', justifyContent: 'center', gap: 0.5 }}>
                        <Tooltip title={t?.common?.view || 'View'} arrow>
                          <Link href={`/${langValue}/operations-safety/audits/${audit.id}`}>
                            <IconButton size='small' sx={{ color: 'primary.main' }}>
                              <i className='ri-eye-line' style={{ fontSize: 16 }} />
                            </IconButton>
                          </Link>
                        </Tooltip>
                        <Tooltip title={t?.common?.edit || 'Edit'} arrow>
                          <IconButton size='small' sx={{ color: 'warning.main' }} onClick={() => onEdit(audit)}>
                            <i className='ri-edit-line' style={{ fontSize: 16 }} />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title={t?.common?.delete || 'Delete'} arrow>
                          <IconButton size='small' sx={{ color: 'error.main' }} onClick={() => onDelete(audit.id, audit.auditNumber)}>
                            <i className='ri-delete-bin-line' style={{ fontSize: 16 }} />
                          </IconButton>
                        </Tooltip>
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
        labelRowsPerPage={dictionary['shared']?.Rows_Per_Page || 'Rows per page'}
      />
    </Card>
  )
}

export default AuditTable
