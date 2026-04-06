'use client'

// React Imports
import { useEffect, useState, useMemo } from 'react'

// Next Imports
import Link from 'next/link'
import { useParams } from 'next/navigation'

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
import TableFilters from './TableFilters'
import AddRiskDrawer from './AddRiskDrawer'
import OptionMenu from '@core/components/option-menu'
import { getDepartments } from '@/services/departmentService'
import { getRisks } from '@/services/riskService'

// Util Imports
import { getLocalizedUrl } from '@/utils/i18n'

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
  const [rowSelection, setRowSelection] = useState({})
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
  const [statuses, setStatuses] = useState<{ status: string; statusName: string }[]>([])

  // Hooks
  const { lang: locale } = useParams()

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
        page: pagination.pageIndex + 1,
        size: pagination.pageSize,
        search: globalFilter || undefined,
        ...(filters.status !== '' && { status: filters.status }),
        ...(filters.departmentId !== '' && { departmentId: filters.departmentId })
      }

      const response: RiskResponse = await getRisks(params)

      // Handle different response structures
      let risksData: RiskDataType[]
      let totalRecords: number

      if (Array.isArray(response)) {
        // Direct array response from external API
        risksData = response
        totalRecords = response.length
      } else if (response && response.data && Array.isArray(response.data)) {
        // Paginated response structure
        risksData = response.data
        totalRecords = response.total || response.data.length
      } else {
        risksData = []
        totalRecords = 0
      }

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
        header: 'Risk Number',
        cell: ({ row }) => (
          <Typography className='font-medium' color='text.primary'>
            {row.original.riskNumber}
          </Typography>
        )
      }),
      columnHelper.accessor('title', {
        header: 'Title',
        cell: ({ row }) => (
          <div className='flex flex-col'>
            <Typography className='font-medium' color='text.primary'>
              {row.original.title}
            </Typography>
            <Typography variant='body2' className='text-gray-500'>
              {row.original.titleAr}
            </Typography>
          </div>
        )
      }),
      columnHelper.accessor('hazardIcon', {
        header: 'Hazard Icon',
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
      columnHelper.accessor('departmentName', {
        header: 'Department',
        cell: ({ row }) => (
          <Typography className='capitalize' color='text.primary'>
            {row.original.departmentName}
          </Typography>
        )
      }),
      columnHelper.accessor('riskOwnerName', {
        header: 'Risk Owner',
        cell: ({ row }) => (
          <Typography className='capitalize' color='text.primary'>
            {row.original.riskOwnerName}
          </Typography>
        )
      }),
      columnHelper.accessor('status', {
        header: 'Status',
        cell: ({ row }) => (
          <div className='flex items-center gap-2'>
            <span className='text-lg'>{row.original.statusColor}</span>
            <Chip
              variant='tonal'
              label={row.original.statusName}
              size='small'
              color='primary'
              className='capitalize'
            />
          </div>
        )
      }),
      columnHelper.accessor('implementationDueDate', {
        header: 'Due Date',
        cell: ({ row }) => (
          <Typography variant='body2'>
            {row.original.implementationDueDate ? new Date(row.original.implementationDueDate).toLocaleDateString() : '-'}
          </Typography>
        )
      }),
      columnHelper.accessor('action', {
        header: 'Action',
        cell: ({ row }) => (
          <div className='flex items-center'>
            <IconButton onClick={() => console.log('View risk:', row.original.id)}>
              <i className='ri-eye-line text-textSecondary' />
            </IconButton>
            <IconButton onClick={() => console.log('Edit risk:', row.original.id)}>
              <i className='ri-edit-box-line text-textSecondary' />
            </IconButton>
            <IconButton onClick={() => console.log('Delete risk:', row.original.id)}>
              <i className='ri-delete-bin-7-line text-textSecondary' />
            </IconButton>
            <OptionMenu
              iconButtonProps={{ size: 'medium' }}
              iconClassName='text-textSecondary'
              options={[
                {
                  text: 'Download',
                  icon: 'ri-download-line',
                  menuItemProps: { className: 'flex items-center gap-2 text-textSecondary' }
                },
                {
                  text: 'Export',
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
    <>
      <Card>
        <CardHeader title='Filters' />
        <TableFilters
          setFilters={setFilters}
          risksData={data}
          departments={departments}
          statuses={statuses}
        />
        <Divider />
        <div className='flex justify-between p-5 gap-4 flex-col items-start sm:flex-row sm:items-center'>
          <Button
            color='secondary'
            variant='outlined'
            startIcon={<i className='ri-upload-2-line text-xl' />}
            className='max-sm:is-full'
          >
            Export
          </Button>
          <div className='flex items-center gap-x-4 gap-4 flex-col max-sm:is-full sm:flex-row'>
            <DebouncedInput
              value={globalFilter ?? ''}
              onChange={value => setGlobalFilter(String(value))}
              placeholder='Search Risk'
              className='max-sm:is-full'
            />
            <Button variant='contained' onClick={() => setAddRiskOpen(!addRiskOpen)} className='max-sm:is-full'>
              Add New Risk
            </Button>
          </div>
        </div>
        <div className='overflow-x-auto'>
          {loading ? (
            <div className='flex justify-center items-center p-10'>
              <CircularProgress />
            </div>
          ) : (
            <table className={tableStyles.table}>
              <thead>
                {table.getHeaderGroups().map(headerGroup => (
                  <tr key={headerGroup.id}>
                    {headerGroup.headers.map(header => (
                      <th key={header.id}>
                        {header.isPlaceholder ? null : (
                          <>
                            <div
                              className={classnames({
                                'flex items-center': header.column.getIsSorted(),
                                'cursor-pointer select-none': header.column.getCanSort()
                              })}
                              onClick={header.column.getToggleSortingHandler()}
                            >
                              {flexRender(header.column.columnDef.header, header.getContext())}
                              {{
                                asc: <i className='ri-arrow-up-s-line text-xl' />,
                                desc: <i className='ri-arrow-down-s-line text-xl' />
                              }[header.column.getIsSorted() as 'asc' | 'desc'] ?? null}
                            </div>
                          </>
                        )}
                      </th>
                    ))}
                  </tr>
                ))}
              </thead>
              {table.getFilteredRowModel().rows.length === 0 ? (
                <tbody>
                  <tr>
                    <td colSpan={table.getVisibleFlatColumns().length} className='text-center'>
                      No risks available
                    </td>
                  </tr>
                </tbody>
              ) : (
                <tbody>
                  {table
                    .getRowModel()
                    .rows.slice(0, table.getState().pagination.pageSize)
                    .map(row => {
                      return (
                        <tr key={row.id} className={classnames({ selected: row.getIsSelected() })}>
                          {row.getVisibleCells().map(cell => (
                            <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>
                          ))}
                        </tr>
                      )
                    })}
                </tbody>
              )}
            </table>
          )}
        </div>
        <TablePagination
          rowsPerPageOptions={[10, 25, 50]}
          component='div'
          className='border-bs'
          count={totalRows}
          rowsPerPage={pagination.pageSize}
          page={pagination.pageIndex}
          onPageChange={(_, page) => {
            setPagination(prev => ({ ...prev, pageIndex: page }))
          }}
          onRowsPerPageChange={e => {
            setPagination(prev => ({ ...prev, pageSize: Number(e.target.value), pageIndex: 0 }))
          }}
        />
      </Card>
      <AddRiskDrawer
        open={addRiskOpen}
        handleClose={() => setAddRiskOpen(!addRiskOpen)}
        departments={departments}
        users={[]} // You would fetch users from a service
        statuses={statuses}
        onSuccess={fetchRisks}
      />
    </>
  )
}

export default RiskListTable
