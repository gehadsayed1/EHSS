'use client'

// React Imports
import { useState, useMemo, useEffect, useRef } from 'react'

import { useParams, useRouter } from 'next/navigation'

// MUI Imports
import { 
  Typography, 
  TextField, 
  MenuItem, 
  Button, 
  TablePagination, 
  IconButton, 
  CircularProgress, 
  InputAdornment, 
  Tooltip, 
  Box, 
  Dialog, 
  DialogContent, 
  Chip 
} from '@mui/material'
import type { TextFieldProps } from '@mui/material/TextField'

// Third-party Imports
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  useReactTable,
  getFilteredRowModel,
  getSortedRowModel
} from '@tanstack/react-table'
import type { FilterFn } from '@tanstack/react-table'
import { rankItem } from '@tanstack/match-sorter-utils'
import type { RankingInfo } from '@tanstack/match-sorter-utils'
import { toast } from 'react-hot-toast'

// Hook & Utils Imports
import { format } from 'date-fns'
import { createPortal } from 'react-dom'

import { useDictionary } from '@/contexts/DictionaryContext'
import { useIncidents } from '@/hooks/useIncidents'
import type { IncidentListItem, IncidentReportData } from '@/types/incidents'
import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'
import IncidentForm from '@/views/incidents/IncidentForm'
import { exportIncidentsToExcel, getIncidentReportData } from '@/services/incident/core'
import { exportToPdf } from '@/utils/exportToPdf'
import IncidentReportTemplate from '@/components/reports/IncidentReportTemplate'

declare module '@tanstack/table-core' {
  interface FilterFns {
    fuzzy: FilterFn<unknown>
  }
  interface FilterMeta {
    itemRank: RankingInfo
  }
}

const fuzzyFilter: FilterFn<any> = (row, columnId, value, addMeta) => {
  const itemRank = rankItem(row.getValue(columnId), value)

  addMeta({ itemRank })

  return itemRank.passed
}

// Internal Components
const DebouncedInput = ({
  value: initialValue,
  onChange,
  debounce = 500,
  ...props
}: {
  value: string | number
  onChange: (value: string | number) => void
  debounce?: number
} & Omit<TextFieldProps, 'onChange'>) => {
  const [value, setValue] = useState(initialValue)
  const onChangeRef = useRef(onChange)

  useEffect(() => {
    onChangeRef.current = onChange
  })

  useEffect(() => {
    setValue(initialValue)
  }, [initialValue])

  const hasMounted = useRef(false)

  useEffect(() => {
    if (!hasMounted.current) {
      hasMounted.current = true

      return
    }

    const timeout = setTimeout(() => {
      onChangeRef.current(value)
    }, debounce)

    return () => clearTimeout(timeout)
  }, [value, debounce])

  return (
    <TextField
      {...props}
      value={value}
      onChange={e => setValue(e.target.value)}
      size='small'
      suppressHydrationWarning
    />
  )
}

// Stable column helper — defined once at module level to avoid re-render loops
const columnHelper = createColumnHelper<IncidentListItem>()

const IncidentList = () => {
  const params = useParams()
  const { lang: locale } = params
  const router = useRouter()
  const localeValue = Array.isArray(locale) ? locale[0] : locale
  const dictionary = useDictionary()
  const [openReportDialog, setOpenReportDialog] = useState(false)
  const [isMounted, setIsMounted] = useState(false)
  const [exportingExcel, setExportingExcel] = useState(false)
  const [exportingPdfId, setExportingPdfId] = useState<string | null>(null)
  const [reportData, setReportData] = useState<IncidentReportData | null>(null)

  useEffect(() => {
    setIsMounted(true)
  }, [])

  const {
    data,
    loading,
    meta,
    params: queryParams,
    updateParams,
    refetch
  } = useIncidents({
    page: 1,
    pageSize: 10,
    searchTerm: '',
    status: '',
    type: '',
    sortBy: 'incidentDateTime',
    sortOrder: 'desc'
  })

  const handleExportExcel = async () => {
    try {
      setExportingExcel(true)

      const exportParams = {
        searchTerm: queryParams.searchTerm,
        status: queryParams.status,
        type: queryParams.type,
        from: queryParams.from,
        to: queryParams.to,
        sortBy: queryParams.sortBy,
        sortOrder: queryParams.sortOrder
      }

      await exportIncidentsToExcel(exportParams)
      toast.success(dictionary['shared'].ExportSuccess || 'Exported successfully')
    } catch (err) {
      toast.error(dictionary['shared'].ExportError || 'Failed to export')
    } finally {
      setExportingExcel(false)
    }
  }

  const handleExportPdf = async (incident: IncidentListItem) => {
    try {
      setExportingPdfId(incident.id)

      // Fetch full report data
      const data = await getIncidentReportData(incident.id)

      setReportData(data)

      // Small timeout to ensure the component is rendered in the hidden container
      setTimeout(async () => {
        const element = document.getElementById('incident-report-root')

        if (element) {
          await exportToPdf(element, {
            fileName: `incident-${incident.incidentNumber}.pdf`
          })
          toast.success(dictionary['shared'].ExportSuccess || 'Exported successfully')
        }

        setExportingPdfId(null)
        setReportData(null)
      }, 500)
    } catch (err) {
      console.error('PDF Export Error:', err)
      toast.error(dictionary['shared'].ExportError || 'Failed to export')
      setExportingPdfId(null)
    }
  }

  const columns = useMemo(() => {
    const typeLabels: Record<number, string> = {
      1: (dictionary['module_3'] as any)?.incidents?.types?.incident || 'Incident',
      2: (dictionary['module_3'] as any)?.incidents?.types?.nearMiss || 'Near Miss',
      3: (dictionary['module_3'] as any)?.incidents?.types?.workInjury || 'Work Injury',
      4: (dictionary['module_3'] as any)?.incidents?.types?.propertyDamage || 'Property Damage'
    }

    const statusLabels: Record<number, string> = {
      1: locale === 'ar' ? 'بانتظار التحقيق' : 'Pending Investigation',
      2: locale === 'ar' ? 'قيد التحقيق' : 'Under Investigation',
      3: locale === 'ar' ? 'مكتمل' : 'Completed',
      4: locale === 'ar' ? 'مغلق' : 'Closed'
    }

    const priorityLabels: Record<number, string> = {
      0: locale === 'ar' ? 'منخفض' : 'Low',
      1: locale === 'ar' ? 'متوسط' : 'Medium',
      2: locale === 'ar' ? 'مرتفع' : 'High',
      3: locale === 'ar' ? 'حرج' : 'Critical'
    }

    const priorityColors: Record<number, string> = {
      0: 'success',
      1: 'warning',
      2: 'orange',
      3: 'error'
    }

    return [
      columnHelper.accessor('incidentNumber', {
        header: dictionary['navigation'].module3_services.incidents_list + ' #',
        cell: ({ row }) => (
          <Typography
            variant='body2'
            sx={{ fontWeight: 700, color: 'primary.main', letterSpacing: '0.5px', fontFamily: 'monospace' }}
          >
            {row.original.incidentNumber}
          </Typography>
        )
      }),
      columnHelper.accessor('typeName', {
        header: dictionary['shared'].Type,
        cell: ({ row }) => (
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              padding: '3px 10px',
              borderRadius: '100px',
              fontSize: '0.75rem',
              fontWeight: 600,
              lineHeight: 1.5,
              whiteSpace: 'nowrap',
              backgroundColor: 'var(--mui-palette-action-selected)',
              color: 'var(--mui-palette-text-primary)'
            }}
          >
            <span style={{ fontSize: 14, lineHeight: 1 }}>{row.original.typeColor}</span>
            {typeLabels[row.original.type] || row.original.typeName}
          </span>
        )
      }),
      columnHelper.accessor('priority', {
        header: dictionary['shared'].Priority || 'Severity',
        cell: ({ row }) => {
          const priority = row.original.priority ?? 0
          const color = priorityColors[priority] || 'grey'
          const label = priorityLabels[priority] || row.original.priorityName

          return (
            <Chip
              label={label}
              color={color as any}
              size='small'
              variant='tonal'
              sx={{
                borderRadius: '6px',
                fontWeight: 700,
                fontSize: '0.7rem',
                height: 24,
                textTransform: 'uppercase',
                ...(color === 'orange' && {
                  bgcolor: 'warning.lightOpacity',
                  color: 'warning.main',
                  border: '1px solid',
                  borderColor: 'warning.main'
                })
              }}
            />
          )
        }
      }),
      columnHelper.accessor('statusName', {
        header: dictionary['shared'].Status,
        cell: ({ row }) => (
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              padding: '3px 10px',
              borderRadius: '100px',
              fontSize: '0.75rem',
              fontWeight: 600,
              lineHeight: 1.5,
              whiteSpace: 'nowrap',
              backgroundColor: 'var(--mui-palette-action-selected)',
              color: 'var(--mui-palette-text-primary)'
            }}
          >
            <span style={{ fontSize: 14, lineHeight: 1 }}>{row.original.statusColor}</span>
            {statusLabels[row.original.status] || row.original.statusName || (
              <Box sx={{ width: '100%', textAlign: 'center' }}>-</Box>
            )}
          </span>
        )
      }),
      columnHelper.accessor('incidentDateTime', {
        header: dictionary['shared'].Date,
        cell: ({ row }) => {
          if (!isMounted || !row.original.incidentDateTime) {
            return (
              <Typography variant='body2' sx={{ width: '100%', textAlign: 'center', color: 'text.disabled' }}>
                -
              </Typography>
            )
          }

          return (
            <Typography variant='body2' sx={{ fontWeight: 500, color: 'text.primary', fontSize: '0.82rem' }}>
              {format(new Date(row.original.incidentDateTime), 'dd/MM/yyyy - HH:mm')}
            </Typography>
          )
        }
      }),
      columnHelper.accessor('location', {
        header: dictionary['shared'].Location,
        cell: ({ row }) => {
          const loc = locale === 'ar' && row.original.locationAr ? row.original.locationAr : row.original.location

          return loc ? (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <i className='ri-map-pin-line' style={{ color: 'var(--mui-palette-text-disabled)', fontSize: '14px' }} />
              <Typography variant='body2' sx={{ color: 'text.secondary', fontSize: '0.82rem' }}>
                {loc}
              </Typography>
            </Box>
          ) : (
            <Typography variant='body2' sx={{ width: '100%', textAlign: 'center', color: 'text.disabled' }}>
              -
            </Typography>
          )
        }
      }),
      columnHelper.accessor('reportedByName', {
        header: dictionary['shared'].ReportedBy,
        cell: ({ row }) =>
          row.original.reportedByName ? (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <Box
                sx={{
                  width: 28,
                  height: 28,
                  borderRadius: '50%',
                  background:
                    'linear-gradient(135deg, var(--mui-palette-primary-main), var(--mui-palette-primary-dark))',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}
              >
                <Typography sx={{ color: '#fff', fontSize: '0.65rem', fontWeight: 700 }}>
                  {row.original.reportedByName?.charAt(0)?.toUpperCase()}
                </Typography>
              </Box>
              <Typography variant='body2' sx={{ fontWeight: 500, color: 'text.primary', fontSize: '0.82rem' }}>
                {row.original.reportedByName}
              </Typography>
            </Box>
          ) : (
            <Typography variant='body2' sx={{ width: '100%', textAlign: 'center', color: 'text.disabled' }}>
              -
            </Typography>
          )
      }),
      columnHelper.accessor('directOfficerName', {
        header: dictionary['shared'].DirectOfficer,
        cell: ({ row }) => (
          <Typography
            variant='body2'
            sx={{
              color: 'text.secondary',
              fontSize: '0.82rem',
              width: '100%',
              textAlign: row.original.directOfficerName ? 'start' : 'center'
            }}
          >
            {row.original.directOfficerName || '-'}
          </Typography>
        )
      }),
      columnHelper.display({
        id: 'actions',
        header: '',
        cell: ({ row }) => (
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 0.5 }}>
            <Tooltip title='View Details'>
              <IconButton
                size='small'
                onClick={e => {
                  e.stopPropagation()
                  router.push(`/${localeValue}/incidents/${row.original.id}`)
                }}
                sx={{ color: 'text.secondary', '&:hover': { color: 'primary.main', bgcolor: 'primary.lighter' } }}
              >
                <i className='ri-eye-line' style={{ fontSize: 16 }} />
              </IconButton>
            </Tooltip>
          </Box>
        )
      })
    ]
  }, [dictionary, locale, localeValue, router, isMounted])

  const table = useReactTable({
    data,
    columns,
    filterFns: { fuzzy: fuzzyFilter },
    state: {
      sorting: queryParams.sortBy ? [{ id: queryParams.sortBy, desc: queryParams.sortOrder === 'desc' }] : []
    },
    onSortingChange: updater => {
      const newSorting = typeof updater === 'function' ? updater(table.getState().sorting) : updater

      if (newSorting.length > 0) {
        updateParams({ sortBy: newSorting[0].id, sortOrder: newSorting[0].desc ? 'desc' : 'asc' })
      }
    },
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    manualSorting: true,
    manualPagination: true
  })

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0 }} suppressHydrationWarning>
      {/* Header */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          mb: 3,
          flexWrap: 'wrap',
          gap: 2
        }}
      >
        <Box>
          <Typography variant='h5' sx={{ fontWeight: 700, mb: 0.5 }}>
            {dictionary['navigation'].module3_title}
          </Typography>
          <Typography variant='body2' sx={{ color: 'text.secondary' }}>
            {dictionary['navigation'].module3_services.incidents_list}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
          {/* <Button
            variant='outlined'
            color='success'
            startIcon={exportingExcel ? <Box sx={{ display: 'flex' }}><CircularProgress size={16} color='inherit' /></Box> : <i className='ri-file-excel-2-line' />}
            onClick={handleExportExcel}
            disabled={exportingExcel}
            sx={{
              borderRadius: 0.5,
              fontWeight: 600,
              textTransform: 'none',
              borderColor: 'success.main',
              color: 'success.main',
              '&:hover': {
                borderColor: 'success.dark',
                bgcolor: 'success.lighter'
              }
            }}
          >
            {dictionary['shared'].ExportExcel || (locale === 'ar' ? 'تصدير Excel' : 'Export Excel')}
          </Button> */}

          <Button
            variant='contained'
            size='large'
            startIcon={<i className='ri-add-line' />}
            onClick={() => setOpenReportDialog(true)}
            suppressHydrationWarning
            sx={{
              borderRadius: 0.5,
              px: 4,
              py: 2,
              fontSize: '1rem',
              textTransform: 'none',
              fontWeight: 600,
              boxShadow: '0 4px 14px rgba(var(--mui-palette-primary-mainChannel) / 0.4)'
            }}
          >
            {dictionary['navigation'].module3_services.report_incident}
          </Button>
        </Box>
      </Box>

      <Dialog
        open={openReportDialog}
        onClose={(_, reason) => {
          if (reason === 'backdropClick' || reason === 'escapeKeyDown') return
        }}
        disableEscapeKeyDown
        fullWidth
        maxWidth='md'
        BackdropProps={{
          sx: {
            backgroundColor: 'rgba(15, 23, 42, 0.55)',
            backdropFilter: 'blur(4px)'
          }
        }}
        PaperProps={{
          sx: {
            borderRadius: '6px',
            boxShadow: '0 20px 60px rgba(2, 6, 23, 0.25)'
          }
        }}
      >
        <DialogContent sx={{ p: { xs: 3, sm: 5 } }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', mb: 4 }}>
            <IconButton onClick={() => setOpenReportDialog(false)} aria-label='close'>
              <i className='tabler-x' />
            </IconButton>
          </Box>

          <IncidentForm
            onCancel={() => setOpenReportDialog(false)}
            onSuccess={() => {
              setOpenReportDialog(false)
              refetch()
            }}
          />
        </DialogContent>
      </Dialog>

      {/* Filters Bar */}
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'nowrap',
          alignItems: 'center',
          gap: 1.5,
          mb: 3,
          overflowX: 'auto'
        }}
      >
        <DebouncedInput
          placeholder={dictionary['shared'].Search + '...'}
          value={queryParams.searchTerm ?? ''}
          onChange={value => updateParams({ searchTerm: String(value) })}
          InputProps={{
            startAdornment: (
              <InputAdornment position='start'>
                <i className='ri-search-line' style={{ color: 'var(--mui-palette-text-disabled)', fontSize: 18 }} />
              </InputAdornment>
            )
          }}
          size='small'
          sx={{
            minWidth: 220,
            flexShrink: 0,
            '& .MuiOutlinedInput-root': {
              borderRadius: '8px',
              bgcolor: 'action.hover',
              '& fieldset': { borderColor: 'divider' },
              '&:hover fieldset': { borderColor: 'primary.main' },
              '&.Mui-focused fieldset': { borderColor: 'primary.main' }
            }
          }}
        />

        <TextField
          select
          size='small'
          value={queryParams.status || ''}
          onChange={e => updateParams({ status: e.target.value })}
          SelectProps={{ displayEmpty: true }}
          sx={{
            minWidth: 150,
            flexShrink: 0,
            '& .MuiOutlinedInput-root': {
              borderRadius: '8px',
              bgcolor: 'action.hover',
              '& fieldset': { borderColor: 'divider' },
              '&:hover fieldset': { borderColor: 'primary.main' },
              '&.Mui-focused fieldset': { borderColor: 'primary.main' }
            }
          }}
        >
          <MenuItem value=''>{dictionary['shared'].Status}</MenuItem>
          <MenuItem value='1'>{dictionary['module_3'].incidents.status.underInvestigation}</MenuItem>
          <MenuItem value='2'>{dictionary['module_3'].incidents.status.completed}</MenuItem>
        </TextField>

        <TextField
          select
          size='small'
          value={queryParams.type || ''}
          onChange={e => updateParams({ type: e.target.value })}
          SelectProps={{ displayEmpty: true }}
          sx={{
            minWidth: 150,
            flexShrink: 0,
            '& .MuiOutlinedInput-root': {
              borderRadius: '8px',
              bgcolor: 'action.hover',
              '& fieldset': { borderColor: 'divider' },
              '&:hover fieldset': { borderColor: 'primary.main' },
              '&.Mui-focused fieldset': { borderColor: 'primary.main' }
            }
          }}
        >
          <MenuItem value=''>{dictionary['shared'].Type}</MenuItem>
          <MenuItem value='1'>{dictionary['module_3'].incidents.types.incident}</MenuItem>
          <MenuItem value='2'>{dictionary['module_3'].incidents.types.workInjury}</MenuItem>
        </TextField>

        <AppReactDatepicker
          selected={queryParams.from ? new Date(queryParams.from) : null}
          onChange={(date: Date | null) => updateParams({ from: date?.toISOString() })}
          placeholderText={dictionary['shared'].FromDate}
          customInput={
            <TextField
              size='small'
              sx={{
                minWidth: 140,
                flexShrink: 0,
                '& .MuiOutlinedInput-root': {
                  borderRadius: '8px',
                  bgcolor: 'action.hover',
                  '& fieldset': { borderColor: 'divider' },
                  '&:hover fieldset': { borderColor: 'primary.main' },
                  '&.Mui-focused fieldset': { borderColor: 'primary.main' }
                }
              }}
            />
          }
        />
        <AppReactDatepicker
          selected={queryParams.to ? new Date(queryParams.to) : null}
          onChange={(date: Date | null) => updateParams({ to: date?.toISOString() })}
          placeholderText={dictionary['shared'].ToDate}
          customInput={
            <TextField
              size='small'
              sx={{
                minWidth: 140,
                flexShrink: 0,
                '& .MuiOutlinedInput-root': {
                  borderRadius: '8px',
                  bgcolor: 'action.hover',
                  '& fieldset': { borderColor: 'divider' },
                  '&:hover fieldset': { borderColor: 'primary.main' },
                  '&.Mui-focused fieldset': { borderColor: 'primary.main' }
                }
              }}
            />
          }
        />
      </Box>

      {/* Table */}
      <Box
        sx={{
          borderRadius: 0.5,
          border: '1px solid',
          borderColor: 'divider',
          bgcolor: 'background.paper',
          overflow: 'hidden'
        }}
      >
        <Box sx={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              {table.getHeaderGroups().map(headerGroup => (
                <tr key={headerGroup.id}>
                  {headerGroup.headers.map(header => (
                    <th
                      key={header.id}
                      style={{
                        padding: '14px 16px',
                        textAlign: 'start',
                        fontSize: '1rem',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        letterSpacing: '0.08em',
                        color: 'var(--mui-palette-text-secondary)',
                        borderBottom: '2px solid var(--mui-palette-divider)',
                        background: 'var(--mui-palette-customColors-tableHeaderBg, var(--mui-palette-action-hover))',
                        whiteSpace: 'nowrap',
                        cursor: header.column.getCanSort() ? 'pointer' : 'default',
                        userSelect: 'none'
                      }}
                      onClick={header.column.getToggleSortingHandler()}
                    >
                      {header.isPlaceholder ? null : (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                          {flexRender(header.column.columnDef.header, header.getContext())}
                          {header.column.getCanSort() && (
                            <Box sx={{ display: 'flex', flexDirection: 'column', opacity: 0.5, lineHeight: 0 }}>
                              {{
                                asc: <i className='ri-arrow-up-s-line' style={{ fontSize: 14, opacity: 1 }} />,
                                desc: <i className='ri-arrow-down-s-line' style={{ fontSize: 14, opacity: 1 }} />
                              }[header.column.getIsSorted() as 'asc' | 'desc'] ?? (
                                <i className='ri-expand-up-down-line' style={{ fontSize: 13 }} />
                              )}
                            </Box>
                          )}
                        </Box>
                      )}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={columns.length} style={{ padding: '48px 16px', textAlign: 'center' }}>
                    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
                      <Box
                        sx={{
                          width: 40,
                          height: 40,
                          borderRadius: '50%',
                          border: '3px solid',
                          borderColor: 'primary.main',
                          borderTopColor: 'transparent',
                          animation: 'spin 0.8s linear infinite',
                          '@keyframes spin': { to: { transform: 'rotate(360deg)' } }
                        }}
                      />
                      <Typography variant='body2' color='text.secondary'>
                        {dictionary['shared'].Loading}
                      </Typography>
                    </Box>
                  </td>
                </tr>
              ) : data.length === 0 ? (
                <tr>
                  <td colSpan={columns.length} style={{ padding: '56px 16px', textAlign: 'center' }}>
                    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1.5 }}>
                      <Typography variant='body1' color='text.secondary' fontWeight={500}>
                        {dictionary['shared'].No_data_available}
                      </Typography>
                    </Box>
                  </td>
                </tr>
              ) : (
                table.getRowModel().rows.map(row => (
                  <tr
                    key={row.id}
                    style={{
                      borderBottom: '1px solid var(--mui-palette-divider)',
                      transition: 'background 0.15s',
                      cursor: 'pointer'
                    }}
                    onMouseEnter={e => (e.currentTarget.style.background = 'var(--mui-palette-action-hover)')}
                    onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                    onClick={() => {
                      router.push(`/${localeValue}/incidents/${row.original.id}`)
                    }}
                  >
                    {row.getVisibleCells().map(cell => (
                      <td
                        key={cell.id}
                        style={{ padding: '13px 16px', verticalAlign: 'middle' }}
                        onClick={e => {
                          // Prevent row click when clicking action buttons
                          if ((e.target as HTMLElement).closest('button')) e.stopPropagation()
                        }}
                      >
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </Box>

        {/* Pagination */}
        <Box sx={{ borderTop: '1px solid', borderColor: 'divider' }}>
          <TablePagination
            component='div'
            count={meta.totalCount}
            page={queryParams.page - 1}
            onPageChange={(_, page) => updateParams({ page: page + 1 })}
            rowsPerPage={queryParams.pageSize}
            onRowsPerPageChange={e => updateParams({ pageSize: parseInt(e.target.value, 10), page: 1 })}
            labelDisplayedRows={({ from, to, count }) => `${from}-${to} ${dictionary['shared'].of} ${count}`}
            labelRowsPerPage={dictionary['shared'].Rows_Per_Page}
          />
        </Box>
      </Box>
      {/* Hidden Container for PDF Capture */}
      {isMounted &&
        reportData &&
        createPortal(
          <Box sx={{ position: 'absolute', left: '-10000px', top: 0, zIndex: -1 }}>
            <IncidentReportTemplate data={reportData} locale={localeValue} />
          </Box>,
          document.body
        )}
    </Box>
  )
}

export default IncidentList
