'use client'

// React Imports
import { useEffect, useState, useMemo } from 'react'

// Next Imports
import Link from 'next/link'
import { useParams, useSearchParams, useRouter } from 'next/navigation'

// MUI Imports
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import Divider from '@mui/material/Divider'
import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import Chip from '@mui/material/Chip'
import Checkbox from '@mui/material/Checkbox'
import IconButton from '@mui/material/IconButton'
import CircularProgress from '@mui/material/CircularProgress'
import { styled } from '@mui/material/styles'
import TablePagination from '@mui/material/TablePagination'
import Avatar from '@mui/material/Avatar'
import Box from '@mui/material/Box'
import InputAdornment from '@mui/material/InputAdornment'
import MenuItem from '@mui/material/MenuItem'
import type { TextFieldProps } from '@mui/material/TextField'

// Third-party Imports
import classnames from 'classnames'
import { rankItem } from '@tanstack/match-sorter-utils'
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  useReactTable,
  getFilteredRowModel,
  getFacetedRowModel,
  getFacetedUniqueValues,
  getFacetedMinMaxValues,
  getPaginationRowModel,
  getSortedRowModel
} from '@tanstack/react-table'
import type { ColumnDef, FilterFn } from '@tanstack/react-table'
import type { RankingInfo } from '@tanstack/match-sorter-utils'

// Type Imports
import type { ThemeColor } from '@core/types'
import type { RiskDataType, RiskParams, RiskResponse } from '@/services/riskService'
import type { Locale } from '@configs/i18n'

// Component Imports
import AddRiskModal from './AddRiskModal'
import OptionMenu from '@core/components/option-menu'
import { getDepartments } from '@/services/departmentService'
import { getRisks } from '@/services/riskService'

// Util Imports
import { getLocalizedUrl } from '@/utils/i18n'
import { useDictionary } from '@/contexts/DictionaryContext'
import { useRiskTableTranslations } from '@/hooks/useRiskTableTranslations'

// Style Imports
import tableStyles from '@core/styles/table.module.css'

declare module '@tanstack/table-core' {
  interface FilterFns {
    fuzzy: FilterFn<unknown>
  }
  interface FilterMeta {
    itemRank: RankingInfo
  }
}

type RiskTypeWithAction = RiskDataType & {
  action?: string
}

type StatusType = {
  [key: string]: ThemeColor
}

// Styled Components
const Icon = styled('i')({})

const fuzzyFilter: FilterFn<any> = (row, columnId, value, addMeta) => {
  // Rank the item
  const itemRank = rankItem(row.getValue(columnId), value)

  // Store the itemRank info
  addMeta({
    itemRank
  })

  // Return if the item should be filtered in/out
  return itemRank.passed
}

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
  // States
  const [value, setValue] = useState(initialValue)

  useEffect(() => {
    setValue(initialValue)
  }, [initialValue])

  useEffect(() => {
    const timeout = setTimeout(() => {
      onChange(value)
    }, debounce)

    return () => clearTimeout(timeout)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value])

  return <TextField {...props} value={value} onChange={e => setValue(e.target.value)} size='small' />
}

// Column Definitions
const columnHelper = createColumnHelper<RiskTypeWithAction>()

const RiskListTable = () => {
  // States
  const [addRiskOpen, setAddRiskOpen] = useState(false)
  const [selectedRisk, setSelectedRisk] = useState<RiskDataType | null>(null)
  const [rowSelection, setRowSelection] = useState({})

  // Handlers
  const handleModalClose = () => {
    setAddRiskOpen(false)
    setSelectedRisk(null)
  }

  const [data, setData] = useState<RiskDataType[]>([])
  const [filteredData, setFilteredData] = useState<RiskDataType[]>([])
  const [globalFilter, setGlobalFilter] = useState('')
  const [loading, setLoading] = useState(false)

  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: 10
  })

  const [totalRows, setTotalRows] = useState(0)

  const [filters, setFilters] = useState({
    status: '',
    departmentId: ''
  })

  const [departments, setDepartments] = useState<{ id: string; name: string }[]>([])
  const [statuses, setStatuses] = useState<{ status: number; statusName: string }[]>([])

  // Hooks
  const { lang: locale } = useParams()
  const t = useRiskTableTranslations()
  const router = useRouter()
  const searchParams = useSearchParams()

  // Update URL with current state (excluding pagination)
  const updateURL = () => {
    const params = new URLSearchParams(searchParams.toString())

    // Remove pagination parameters from URL
    params.delete('Page')
    params.delete('PageSize')

    // Update filters with capital letters
    if (filters.status) {
      params.set('status', filters.status)
    } else {
      params.delete('status')
    }

    if (filters.departmentId) {
      params.set('departmentId', filters.departmentId)
    } else {
      params.delete('departmentId')
    }

    if (globalFilter) {
      params.set('SearchTerm', globalFilter)
    } else {
      params.delete('SearchTerm')
    }

    const newURL = `${window.location.pathname}?${params.toString()}`

    router.replace(newURL)
  }

  // Fetch departments
  useEffect(() => {
    const fetchDepartments = async () => {
      try {
        const deptData = await getDepartments()

        setDepartments(deptData || [])
      } catch (error) {
        console.error('Error fetching departments:', error)
      }
    }

    fetchDepartments()
  }, [])

  // Fetch risks
  const fetchRisks = async () => {
    setLoading(true)

    try {
      const params: RiskParams = {
        Page: pagination.pageIndex + 1,
        PageSize: pagination.pageSize,
        SearchTerm: globalFilter || undefined,
        ...(filters.status !== '' && { status: filters.status }),
        ...(filters.departmentId !== '' && { departmentId: filters.departmentId })
      }

      const response: RiskResponse = await getRisks(params)

      // Use the backend response structure
      const risksData = response.items || []
      const totalRecords = response.totalCount || 0

      setData(risksData)
      setFilteredData(risksData)
      setTotalRows(totalRecords)

      // Extract unique statuses from response
      if (risksData && risksData.length > 0) {
        const uniqueStatuses = Array.from(
          new Map(risksData.map(risk => [risk.status, { status: risk.status, statusName: risk.statusName }])).values()
        )

        setStatuses(uniqueStatuses)
      } else {
        setStatuses([])
      }
    } catch (error) {
      console.error('Error fetching risks:', error)
      setData([])
      setFilteredData([])
      setTotalRows(0)
      setStatuses([])
    } finally {
      setLoading(false)
    }
  }

  // Initialize state from URL on mount (excluding pagination)
  useEffect(() => {
    const status = searchParams.get('status') || ''
    const departmentId = searchParams.get('departmentId') || ''
    const search = searchParams.get('SearchTerm') || ''

    setFilters({ status, departmentId })
    setGlobalFilter(search)
  }, [])

  // Update URL when filters and search change (excluding pagination)
  useEffect(() => {
    updateURL()
  }, [filters, globalFilter])

  useEffect(() => {
    fetchRisks()
  }, [pagination.pageIndex, pagination.pageSize, filters, globalFilter])

  const columns = useMemo<ColumnDef<RiskTypeWithAction, any>[]>(
    () => [
      {
        id: 'select',
        header: ({ table }) => (
          <Checkbox
            {...{
              checked: table.getIsAllRowsSelected(),
              indeterminate: table.getIsSomeRowsSelected(),
              onChange: table.getToggleAllRowsSelectedHandler()
            }}
          />
        ),
        cell: ({ row }) => (
          <Checkbox
            {...{
              checked: row.getIsSelected(),
              disabled: !row.getCanSelect(),
              indeterminate: row.getIsSomeSelected(),
              onChange: row.getToggleSelectedHandler()
            }}
          />
        )
      },
      columnHelper.accessor('riskNumber', {
        header: t.columns.riskNumber,
        cell: ({ row }) => (
          <Typography
            variant='body2'
            sx={{ fontWeight: 700, color: 'primary.main', letterSpacing: '0.5px', fontFamily: 'monospace' }}
          >
            {row.original.riskNumber}
          </Typography>
        )
      }),
      columnHelper.accessor('title', {
        header: t.columns.title,
        cell: ({ row }) => (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, minWidth: 250 }}>
            <Typography variant='body2' sx={{ fontWeight: 500, color: 'text.primary', lineHeight: 1.4 }}>
              {row.original.title}
            </Typography>
            {row.original.titleAr && (
              <Typography variant='caption' sx={{ color: 'text.secondary', lineHeight: 1.3 }}>
                {row.original.titleAr}
              </Typography>
            )}
          </Box>
        ),
        size: 300,
        minSize: 250
      }),
      columnHelper.accessor('description', {
        header: t.columns.description,
        cell: ({ row }) => (
          <Box sx={{ maxWidth: 300 }}>
            <Typography 
              variant='body2' 
              sx={{ 
                color: 'text.secondary', 
                lineHeight: 1.4,
                overflow: 'hidden',
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
                textOverflow: 'ellipsis'
              }}
            >
              {row.original.description}
            </Typography>
          </Box>
        ),
        size: 250,
        minSize: 200
      }),
      columnHelper.accessor('hazardIcon', {
        header: t.columns.hazardIcon,
        cell: ({ row }) => (
          <div className='flex items-center gap-2'>
            {row.original.hazardIconUrl ? (
              <Avatar src={row.original.hazardIconUrl} alt={row.original.hazardIcon} sx={{ width: 32, height: 32 }} />
            ) : (
              <Avatar sx={{ width: 32, height: 32, bgcolor: 'primary.main' }}>
                {row.original.hazardIcon?.charAt(0) || 'H'}
              </Avatar>
            )}
            <Typography variant='body2'>{row.original.hazardIcon}</Typography>
          </div>
        )
      }),
      columnHelper.accessor('locationName', {
        header: t.columns.location,
        cell: ({ row }) => (
          <Typography variant='body2' color='text.primary'>
            {row.original.locationName || '-'}
          </Typography>
        )
      }),
      columnHelper.accessor('departmentName', {
        header: t.columns.department,
        cell: ({ row }) => (
          <Typography className='capitalize' color='text.primary'>
            {row.original.departmentName}
          </Typography>
        )
      }),
      columnHelper.accessor('activityName', {
        header: t.columns.activity,
        cell: ({ row }) => (
          <Typography variant='body2' color='text.primary'>
            {row.original.activityName || '-'}
          </Typography>
        )
      }),
      columnHelper.accessor('chemicalProductIdentifier', {
        header: t.columns.chemical,
        cell: ({ row }) => (
          <Typography variant='body2' color='text.primary'>
            {row.original.chemicalProductIdentifier || '-'}
          </Typography>
        )
      }),
      columnHelper.accessor('riskOwnerName', {
        header: t.columns.riskOwner,
        cell: ({ row }) => (
          <Typography className='capitalize' color='text.primary'>
            {row.original.riskOwnerName}
          </Typography>
        )
      }),
      columnHelper.accessor('responsiblePartyName', {
        header: t.columns.responsibleParty,
        cell: ({ row }) => (
          <Typography variant='body2' color='text.primary'>
            {row.original.responsiblePartyName || '-'}
          </Typography>
        )
      }),
      columnHelper.accessor('status', {
        header: t.columns.status,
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
            {row.original.statusName}
          </span>
        )
      }),
      columnHelper.accessor('implementationDueDate', {
        header: t.columns.dueDate,
        cell: ({ row }) => (
          <Typography variant='body2'>
            {row.original.implementationDueDate
              ? new Date(row.original.implementationDueDate).toLocaleDateString()
              : '-'}
          </Typography>
        )
      }),
      columnHelper.accessor('implementedAt', {
        header: t.columns.implemented,
        cell: ({ row }) => (
          <Typography variant='body2'>
            {row.original.implementedAt ? new Date(row.original.implementedAt).toLocaleDateString() : '-'}
          </Typography>
        )
      }),
      columnHelper.accessor('closedAt', {
        header: t.columns.closed,
        cell: ({ row }) => (
          <Typography variant='body2'>
            {row.original.closedAt ? new Date(row.original.closedAt).toLocaleDateString() : '-'}
          </Typography>
        )
      }),
      columnHelper.accessor('createdByName', {
        header: t.columns.createdBy,
        cell: ({ row }) => (
          <Typography variant='body2' color='text.primary'>
            {row.original.createdByName}
          </Typography>
        )
      }),
      columnHelper.accessor('createdAt', {
        header: t.columns.created,
        cell: ({ row }) => (
          <Typography variant='body2'>{new Date(row.original.createdAt).toLocaleDateString()}</Typography>
        )
      }),
      columnHelper.accessor('action', {
        header: t.columns.action,
        cell: ({ row }) => (
          <div className='flex items-center'>
            <IconButton 
              onClick={() => {
                const riskDetailsUrl = getLocalizedUrl(`/apps/risk/${row.original.id}`, locale as Locale)
                router.push(riskDetailsUrl)
              }}
              title={t.actions.view}
            >
              <i className='ri-eye-line text-textSecondary' />
            </IconButton>
            <IconButton
              onClick={() => {
                setSelectedRisk(row.original)
                setAddRiskOpen(true)
              }}
              title={t.actions.edit}
            >
              <i className='ri-edit-box-line text-textSecondary' />
            </IconButton>
            <IconButton 
              onClick={() => console.log('Delete risk:', row.original.id)}
              title={t.actions.delete}
            >
              <i className='ri-delete-bin-7-line text-textSecondary' />
            </IconButton>
            <OptionMenu
              iconButtonProps={{ size: 'medium' }}
              iconClassName='text-textSecondary'
              options={[
                {
                  text: t.actions.download,
                  icon: 'ri-download-line',
                  menuItemProps: { className: 'flex items-center gap-2 text-textSecondary' }
                },
                {
                  text: t.actions.export,
                  icon: 'ri-file-text-line',
                  menuItemProps: { className: 'flex items-center gap-2 text-textSecondary' }
                }
              ]}
            />
          </div>
        ),
        enableSorting: false
      })
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [data, filteredData]
  )

  const table = useReactTable({
    data: filteredData,
    columns,
    filterFns: {
      fuzzy: fuzzyFilter
    },
    state: {
      rowSelection,
      globalFilter,
      pagination
    },
    pageCount: Math.ceil(totalRows / pagination.pageSize),
    enableRowSelection: true,
    globalFilterFn: fuzzyFilter,
    onRowSelectionChange: setRowSelection,
    getCoreRowModel: getCoreRowModel(),
    onGlobalFilterChange: setGlobalFilter,
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    onPaginationChange: setPagination,
    manualPagination: true,
    manualFiltering: true
  })

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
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
            {t.title}
          </Typography>
          <Typography variant='body2' sx={{ color: 'text.secondary' }}>
            {t.filters}
          </Typography>
        </Box>
        <Button
          variant='contained'
          size='large'
          startIcon={<i className='ri-add-line' />}
          onClick={() => {
            setSelectedRisk(null)
            setAddRiskOpen(true)
          }}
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
          {t.addNew}
        </Button>
      </Box>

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
          value={globalFilter ?? ''}
          onChange={value => setGlobalFilter(String(value))}
          placeholder={t.search}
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
          value={filters.status || ''}
          onChange={e => setFilters(prev => ({ ...prev, status: e.target.value }))}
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
          <MenuItem value=''>{t.columns.status}</MenuItem>
          {statuses.map(status => (
            <MenuItem key={status.status} value={status.status.toString()}>
              {status.statusName}
            </MenuItem>
          ))}
        </TextField>

        <TextField
          select
          size='small'
          value={filters.departmentId || ''}
          onChange={e => setFilters(prev => ({ ...prev, departmentId: e.target.value }))}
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
          <MenuItem value=''>{t.columns.department}</MenuItem>
          {departments.map(dept => (
            <MenuItem key={dept.id} value={dept.id}>
              {dept.name}
            </MenuItem>
          ))}
        </TextField>

        <Button
          color='secondary'
          variant='outlined'
          startIcon={<i className='ri-upload-2-line text-xl' />}
          sx={{
            minWidth: 120,
            flexShrink: 0,
            borderRadius: '8px',
            bgcolor: 'action.hover',
            borderColor: 'divider',
            '&:hover': { borderColor: 'primary.main' }
          }}
        >
          {t.export}
        </Button>
      </Box>
      {/* Table */}
      <Box
        sx={{
          borderRadius: 1,
          border: '1px solid',
          borderColor: 'divider',
          bgcolor: 'background.paper',
          overflow: 'hidden'
        }}
      >
        <Box sx={{ overflowX: 'auto', padding: '0 2px' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              {table.getHeaderGroups().map(headerGroup => (
                <tr key={headerGroup.id}>
                  {headerGroup.headers.map(header => (
                    <th
                      key={header.id}
                      style={{
                        padding: '14px 18px',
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
                        Loading...
                      </Typography>
                    </Box>
                  </td>
                </tr>
              ) : filteredData.length === 0 ? (
                <tr>
                  <td colSpan={columns.length} style={{ padding: '56px 16px', textAlign: 'center' }}>
                    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1.5 }}>
                      <i
                        className='ri-file-search-line'
                        style={{ fontSize: 40, color: 'var(--mui-palette-text-disabled)' }}
                      />
                      <Typography variant='body1' color='text.secondary' fontWeight={500}>
                        {t.noRisks}
                      </Typography>
                    </Box>
                  </td>
                </tr>
              ) : (
                table
                  .getRowModel()
                  .rows.slice(0, table.getState().pagination.pageSize)
                  .map(row => (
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
                        const riskDetailsUrl = getLocalizedUrl(`/apps/risk/${row.original.id}`, locale as Locale)
                        router.push(riskDetailsUrl)
                      }}
                    >
                      {row.getVisibleCells().map(cell => (
                        <td
                          key={cell.id}
                          style={{ padding: '16px 18px', verticalAlign: 'middle' }}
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
            count={totalRows}
            page={pagination.pageIndex}
            onPageChange={(_, page) => {
              setPagination(prev => ({ ...prev, pageIndex: page }))
            }}
            rowsPerPage={pagination.pageSize}
            onRowsPerPageChange={e => {
              setPagination(prev => ({ ...prev, pageSize: Number(e.target.value), pageIndex: 0 }))
            }}
            rowsPerPageOptions={[10, 25, 50]}
            labelDisplayedRows={({ from, to, count }) => `${from}-${to} of ${count}`}
            labelRowsPerPage='Rows per page'
          />
        </Box>
      </Box>
      <AddRiskModal
        open={addRiskOpen}
        handleClose={handleModalClose}
        riskData={selectedRisk}
        departments={departments}
        users={[]} // You would fetch users from a service
        statuses={statuses.map(s => ({ ...s, status: s.status.toString() }))}
        onSuccess={fetchRisks}
      />
    </Box>
  )
}

export default RiskListTable
