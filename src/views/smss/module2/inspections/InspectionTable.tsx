'use client'

import { useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { Box, Typography, IconButton, Tooltip, Skeleton, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Card, Divider, TablePagination } from '@mui/material'
import { useInspectionTranslations } from '@/hooks/useInspectionTranslations'
import { useLocale } from '@/app/[lang]/(modules)/operations-safety/_context/LocaleContext'
import type { InspectionListItemDTO } from '@/services/operations-safety-services/inspections'
import type { Department } from '@/server/queries/lookupQueries'
import type { InspectionTemplateType } from '@/services/operations-safety-services/inspections'
import Link from 'next/link'
import OpenDialogOnElementClick from '@/components/dialogs/OpenDialogOnElementClick'
import InspectionForm from './InspectionForm'
import { useSSRSafeDate } from '@/utils/dateFormat'
import { useDictionary } from '@/contexts/DictionaryContext'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

interface InspectionTableProps {
  data: InspectionListItemDTO[]
  loading: boolean
  error: string | null
  pagination: {
    pageIndex: number
    pageSize: number
  }
  totalCount: number
  langValue: string
  tableRef: React.RefObject<HTMLDivElement | null>
  
  // Lookup data for localization
  templates?: InspectionTemplateType[]
  departments?: Department[]
  
  // Actions only - no internal state
  onEdit: (inspection: InspectionListItemDTO) => void
  onDelete: (id: string, number: string) => void
  onView: (inspection: InspectionListItemDTO) => void
  onPageChange: (page: number) => void
  onPageSizeChange: (size: number) => void
}

const InspectionTable = ({
  data,
  loading,
  error,
  pagination,
  totalCount,
  langValue,
  tableRef,
  templates = [],
  departments = [],
  onEdit,
  onDelete,
  onView,
  onPageChange,
  onPageSizeChange
}: InspectionTableProps) => {
  const t = useInspectionTranslations()
  const { formatDate, formatTime } = useSSRSafeDate()
  const dictionary = useDictionary()
  const locale = useLocale()
  const router = useRouter()
  
  // Build lookup maps for fast O(1) resolution
  const templateMap = useMemo(() => new Map(templates.map(t => [t.id, t])), [templates])
  const deptMap = useMemo(() => new Map(departments.map(d => [d.id, d])), [departments])
  
  const isAr = locale === 'ar'

  // Resolve a localized name: prefer the lookup nameAr/name, fall back to the API string.
  // If the lookup misses and the fallback is Arabic-only, hide it on EN locale.
  const isArabicOnly = (s: string | null | undefined) => !!s && /[\u0600-\u06FF]/.test(s) && !/[A-Za-z]/.test(s)

  const templateName = (id: string | null | undefined, fallback: string | null | undefined) => {
    if (!id) return fallback ?? null
    const tmpl = templateMap.get(id)
    if (tmpl) return (isAr ? tmpl?.nameAr || tmpl?.name : tmpl?.name) ?? fallback ?? null
    if (!isAr && isArabicOnly(fallback)) return null
    return fallback ?? null
  }
  
  const deptName = (id: string | null | undefined, fallback: string | null | undefined) => {
    if (!id) return fallback ?? null
    const d = deptMap.get(id)
    if (d) return (isAr ? d?.nameAr || d?.name : d?.name) ?? fallback ?? null
    if (!isAr && isArabicOnly(fallback)) return null
    return fallback ?? null
  }
  

  return (
    <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', overflow: 'hidden', borderRadius: '14px' }}>
      <TableContainer
        component={Paper}
        elevation={0}
        sx={{
          overflowX: 'auto',
          '&::-webkit-scrollbar': { height: 6 },
          '&::-webkit-scrollbar-track': { bgcolor: 'transparent' },
          '&::-webkit-scrollbar-thumb': {
            bgcolor: 'divider',
            borderRadius: 3,
            transition: 'background-color 0.2s'
          },
          '&:hover::-webkit-scrollbar-thumb': { bgcolor: 'text.disabled' },
          scrollbarWidth: 'thin',
          scrollbarColor: 'var(--mui-palette-divider) transparent'
        }}
      >
        <Table sx={{ tableLayout: 'auto', minWidth: 1100 }}>
          <TableHead>
            <TableRow sx={{ bgcolor: 'customColors.tableHeaderBg' }}>
              {[
                { key: 'number', label: t?.table?.columns?.number || 'Number' },
                { key: 'type', label: t?.table?.columns?.type || 'Type' },
                { key: 'location', label: t?.table?.columns?.location || 'Location' },
                { key: 'department', label: t?.table?.columns?.department || 'Department' },
                { key: 'inspector', label: t?.table?.columns?.inspector || 'Inspector' },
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
                {t?.table?.columns?.actions || 'Actions'}
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              [...Array(pagination.pageSize)].map((_, index) => (
                <TableRow key={`skeleton-${index}`}>
                  {[...Array(8)].map((_, colIndex) => (
                    <TableCell key={`col-${colIndex}`}>
                      <Skeleton variant='text' animation='wave' height={24} width={colIndex === 0 ? '80%' : '60%'} />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : error ? (
              <TableRow>
                <TableCell colSpan={8}>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 2, py: 4 }}>
                    <i className='ri-error-warning-line' style={{ fontSize: 20, color: 'var(--mui-palette-error-main)' }} />
                    <Typography
                      variant='body2'
                      sx={{
                        color: 'error.main',
                        fontWeight: 500
                      }}
                    >
                      {error}
                    </Typography>
                  </Box>
                </TableCell>
              </TableRow>
            ) : data.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8}>
                  <Box sx={{ textAlign: 'center', py: 4 }}>
                    {t?.common?.noResults || 'No data available'}
                  </Box>
                </TableCell>
              </TableRow>
            ) : (
              data.map((inspection) => {
                const date = new Date(inspection.scheduledDate)
                const dateObj = new Date(date)
                const currentLocale = langValue === 'ar' ? 'ar-EG' : 'en-US'

                return (
                  <TableRow
                    key={inspection.id}
                    hover
                    sx={{ cursor: 'pointer', '&:last-child td': { border: 0 }, transition: 'background-color 0.15s' }}
                    onClick={() => router.push(`/${langValue}/operations-safety/inspections/${inspection.id}`)}
                  >
                    {/* Inspection number - sticky column */}
                    <TableCell
                      sx={{
                        py: 2,
                        px: 2,
                        minWidth: 200,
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
                          className='ri-file-search-line'
                          style={{ fontSize: 13, color: 'var(--mui-palette-primary-main)', opacity: 0.8 }}
                        />
                        <Typography
                          variant='caption'
                          color='primary.main'
                          fontWeight={700}
                          sx={{ fontFamily: 'monospace', whiteSpace: 'nowrap' }}
                        >
                          {inspection.inspectionNumber}
                        </Typography>
                      </Box>
                    </TableCell>

                    {/* Type */}
                    <TableCell sx={{ py: 2, px: 2, minWidth: 180, verticalAlign: 'top' }}>
                      <Typography color='text.primary' variant='body2' sx={{ fontWeight: 600 }}>
                        {locale === 'ar' && inspection.templateNameAr ? inspection.templateNameAr : templateName(inspection.templateId, inspection.templateName) || '—'}
                      </Typography>
                    </TableCell>

                    {/* Location */}
                    <TableCell sx={{ py: 2, px: 2, minWidth: 160, verticalAlign: 'top' }}>
                      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 0.75 }}>
                        <i className='ri-map-pin-line' style={{ fontSize: 13, opacity: 0.5, marginTop: 2 }} />
                        <Typography color='text.primary' variant='body2'>
                          {locale === 'ar' && inspection.locationAr ? inspection.locationAr : inspection.location}
                        </Typography>
                      </Box>
                    </TableCell>

                    {/* Department */}
                    <TableCell sx={{ py: 2, px: 2, minWidth: 160, verticalAlign: 'top' }}>
                      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 0.75 }}>
                        <i className='ri-building-line' style={{ fontSize: 13, opacity: 0.5, marginTop: 2 }} />
                        <Typography color='text.primary' variant='body2'>
                          {locale === 'ar' && inspection.departmentNameAr ? inspection.departmentNameAr : deptName(inspection.departmentId, inspection.departmentName) || '—'}
                        </Typography>
                      </Box>
                    </TableCell>

                    {/* Inspector */}
                    <TableCell sx={{ py: 2, px: 2, minWidth: 180, verticalAlign: 'top' }}>
                      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 0.75 }}>
                        <i className='ri-user-star-line' style={{ fontSize: 13, color: 'var(--mui-palette-primary-main)', opacity: 0.8, marginTop: 2 }} />
                        <Typography color='text.primary' variant='body2' sx={{ fontWeight: 600 }}>
                          {locale === 'ar' && inspection.inspectorNameAr ? inspection.inspectorNameAr : inspection.inspectorName}
                        </Typography>
                      </Box>
                    </TableCell>

                    {/* Date */}
                    <TableCell sx={{ py: 2, px: 2, minWidth: 160, verticalAlign: 'top' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mb: 0.25 }}>
                        <i className='ri-calendar-line' style={{ fontSize: 13, opacity: 0.5 }} />
                        <Typography variant='body2' sx={{ fontWeight: 600 }}>
                          {formatDate(dateObj, currentLocale, {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric'
                          })}
                        </Typography>
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 0.75 }}>
                        <i className='ri-time-line' style={{ fontSize: 13, opacity: 0.5, marginTop: 2 }} />
                        <Typography
                          variant='caption'
                          color='text.secondary'
                          sx={{ whiteSpace: 'normal', wordBreak: 'break-word' }}
                        >
                          {formatTime(dateObj, currentLocale, {
                            hour: '2-digit',
                            minute: '2-digit',
                            hour12: true
                          })}
                        </Typography>
                      </Box>
                    </TableCell>

                    {/* Status */}
                    <TableCell sx={{ py: 2, px: 2, minWidth: 120, verticalAlign: 'top' }}>
                      <Box
                        component='span'
                        sx={{
                          width: 100,
                          height: 32,
                          px: 2,
                          py: 0.5,
                          borderRadius: '8px',
                          fontSize: '0.75rem',
                          fontWeight: 600,
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: 1,
                          whiteSpace: 'nowrap',
                          textTransform: 'capitalize',
                          ...(inspection.statusName?.toLowerCase() === 'completed' && {
                            color: 'primary.main'
                          }),
                          ...(inspection.statusName?.toLowerCase() === 'pending' && {
                            color: 'warning.main'
                          }),
                          ...(inspection.statusName?.toLowerCase() === 'in progress' && {
                            color: 'info.main'
                          }),
                          ...(inspection.statusName?.toLowerCase() === 'cancelled' && {
                            color: 'error.main'
                          }),
                          ...(inspection.statusName?.toLowerCase() === 'open' && {
                            color: 'primary.main'
                          }),
                          ...((inspection.statusName?.toLowerCase() === 'closed' || inspection.statusName?.toLowerCase() === 'close') && {
                            color: 'text.secondary'
                          }),
                          ...(!['completed', 'pending', 'in progress', 'cancelled', 'open', 'closed', 'close'].includes(inspection.statusName?.toLowerCase() || '') && {
                            color: 'text.secondary'
                          })
                        }}
                      >
                        {inspection.statusName?.toLowerCase() === 'completed' && (
                          <i className='ri-checkbox-circle-fill' style={{ fontSize: 14 }} />
                        )}
                        {inspection.statusName?.toLowerCase() === 'pending' && (
                          <i className='ri-time-fill' style={{ fontSize: 14 }} />
                        )}
                        {inspection.statusName?.toLowerCase() === 'in progress' && (
                          <i className='ri-loader-4-fill' style={{ fontSize: 14 }} />
                        )}
                        {inspection.statusName?.toLowerCase() === 'cancelled' && (
                          <i className='ri-close-circle-fill' style={{ fontSize: 14 }} />
                        )}
                        {inspection.statusName?.toLowerCase() === 'open' && (
                          <i className='ri-door-open-fill' style={{ fontSize: 14 }} />
                        )}
                        {(inspection.statusName?.toLowerCase() === 'closed' || inspection.statusName?.toLowerCase() === 'close') && (
                          <i className='ri-lock-fill' style={{ fontSize: 14 }} />
                        )}
                        {!['completed', 'pending', 'in progress', 'cancelled', 'open', 'closed', 'close'].includes(inspection.statusName?.toLowerCase() || '') && (
                          <i className='ri-question-fill' style={{ fontSize: 14 }} />
                        )}
                        {locale === 'ar' && inspection.statusNameAr ? inspection.statusNameAr : inspection.statusName}
                      </Box>
                    </TableCell>

                    {/* Actions - sticky column */}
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
                        <Tooltip title={t?.table?.actions?.view || 'View'} arrow>
                          <Link href={`/${langValue}/operations-safety/inspections/${inspection.id}`}>
                            <IconButton size='small' sx={{ color: 'primary.main' }}>
                              <i className='ri-eye-line' style={{ fontSize: 16 }} />
                            </IconButton>
                          </Link>
                        </Tooltip>
                        <Tooltip title={t?.table?.actions?.edit || 'Edit'} arrow>
                          <PermissionGate permission={PERMISSIONS.INSPECTIONS.EDIT}>
                            <OpenDialogOnElementClick
                              element={IconButton}
                              elementProps={{
                                size: 'small',
                                sx: { color: 'warning.main' },
                                children: <i className='ri-edit-line' style={{ fontSize: 16 }} />
                              }}
                              dialog={InspectionForm}
                              dialogProps={{ mode: 'edit', initialData: inspection, onSuccess: () => {} }}
                            />
                          </PermissionGate>
                        </Tooltip>
                        {/* Hide delete for closed inspections */}
                        {!(inspection.statusName?.toLowerCase() === 'closed' || inspection.statusName?.toLowerCase() === 'close') && (
                          <Tooltip title={t?.table?.actions?.delete || 'Delete'} arrow>
                            <PermissionGate permission={PERMISSIONS.INSPECTIONS.DELETE}>
                              <IconButton
                                size='small'
                                onClick={() => onDelete(inspection.id, inspection.inspectionNumber)}
                                sx={{ color: 'error.main' }}
                              >
                                <i className='ri-delete-bin-line' style={{ fontSize: 16 }} />
                              </IconButton>
                            </PermissionGate>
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
        rowsPerPageOptions={[5, 7, 10, 25]}
        labelRowsPerPage={dictionary['shared']?.Rows_Per_Page || 'Rows per page'}
        labelDisplayedRows={({ from, to, count }) => `${from}-${to} ${dictionary['shared']?.of || 'of'} ${count}`}
        sx={{ borderTop: 0 }}
      />
    </Card>
  )
}

export default InspectionTable
