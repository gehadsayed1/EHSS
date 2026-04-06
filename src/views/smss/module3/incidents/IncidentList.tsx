'use client'

// React Imports
import { useState, useMemo, useEffect, useRef } from 'react'

import { useParams } from 'next/navigation'

// MUI Imports
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import Typography from '@mui/material/Typography'
import TextField from '@mui/material/TextField'
import MenuItem from '@mui/material/MenuItem'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import TablePagination from '@mui/material/TablePagination'
import type { TextFieldProps } from '@mui/material/TextField'

// Third-party Imports
import classnames from 'classnames'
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

// Hook & Utils Imports
import { useDictionary } from '@/contexts/DictionaryContext'
import { useIncidents } from '@/hooks/useIncidents'
import type { IncidentListItem } from '@/types/incidents'
import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'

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

  // Store onChange in a ref so changing it never re-triggers the debounce effect
  const onChangeRef = useRef(onChange)

  useEffect(() => {
    onChangeRef.current = onChange
  })

  useEffect(() => {
    setValue(initialValue)
  }, [initialValue])

  // Only re-run when the typed value or debounce duration changes — NOT when onChange changes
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

  return <TextField {...props} value={value} onChange={e => setValue(e.target.value)} size='small' />
}

// Stable column helper — defined once at module level to avoid re-render loops
const columnHelper = createColumnHelper<IncidentListItem>()

const IncidentList = () => {
  // Hooks
  const params = useParams()
  const { lang: locale } = params
  const dictionary = useDictionary()

  const { data, loading, meta, params: queryParams, updateParams } = useIncidents({
    page: 1,
    pageSize: 10,
    searchTerm: '',
    status: '',
    type: '',
    sortBy: 'incidentDateTime',
    sortOrder: 'desc'
  })

  // columnHelper is stable, defined outside the component

  const columns = useMemo(() => [
    columnHelper.accessor('incidentNumber', {
      header: dictionary['navigation'].module3_services.incidents_list + ' #',
      cell: ({ row }) => (
        <Typography color='text.primary' className='font-medium'>
          {row.original.incidentNumber}
        </Typography>
      )
    }),
    columnHelper.accessor('typeName', {
      header: dictionary['shared'].Type,
      cell: ({ row }) => (
        <Chip
          label={row.original.typeName}
          size='small'
          sx={{
            backgroundColor: `${row.original.typeColor}22`,
            color: row.original.typeColor,
            fontWeight: 500
          }}
        />
      )
    }),
    columnHelper.accessor('statusName', {
      header: dictionary['shared'].Status,
      cell: ({ row }) => (
        <Chip
          label={row.original.statusName}
          size='small'
          sx={{
            backgroundColor: `${row.original.statusColor}22`,
            color: row.original.statusColor,
            fontWeight: 500
          }}
        />
      )
    }),
    columnHelper.accessor('incidentDateTime', {
      header: dictionary['shared'].Date,
      cell: ({ row }) => <Typography color='text.secondary'>{new Date(row.original.incidentDateTime).toLocaleString(locale as string)}</Typography>
    }),
    columnHelper.accessor('location', {
      header: dictionary['shared'].Location,
      cell: ({ row }) => <Typography color='text.secondary'>{row.original.location}</Typography>
    }),
    columnHelper.accessor('reportedByName', {
      header: dictionary['shared'].ReportedBy,
      cell: ({ row }) => <Typography color='text.primary'>{row.original.reportedByName}</Typography>
    })
  ], [dictionary, locale])

  const table = useReactTable({
    data,
    columns,
    filterFns: {
      fuzzy: fuzzyFilter
    },
    state: {
      sorting: queryParams.sortBy ? [{ id: queryParams.sortBy, desc: queryParams.sortOrder === 'desc' }] : []
    },
    onSortingChange: (updater) => {
      const newSorting = typeof updater === 'function' ? updater(table.getState().sorting) : updater

      if (newSorting.length > 0) {
        updateParams({
          sortBy: newSorting[0].id,
          sortOrder: newSorting[0].desc ? 'desc' : 'asc'
        })
      }
    },
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    manualSorting: true,
    manualPagination: true
  })

  return (
    <Card>
      <CardHeader
        title={dictionary['navigation'].module3_title}
        subheader={dictionary['navigation'].module3_services.incidents_list}
        sx={{ '& .MuiCardHeader-action': { m: 0 } }}
        action={
          <Button
            variant='contained'
            startIcon={<i className='ri-add-line' />}
            href={`/${locale}/incidents/report`}
          >
            {dictionary['navigation'].module3_services.report_incident}
          </Button>
        }
      />

      {/* Filters Section */}
      <div className='flex flex-wrap items-center gap-4 p-5 border-be'>
        <DebouncedInput
          placeholder={dictionary['shared'].Search}
          value={queryParams.searchTerm ?? ''}
          onChange={value => updateParams({ searchTerm: String(value) })}
          className='max-is-[250px] is-full'
        />

        <TextField
          select
          size='small'
          label={dictionary['shared'].Status}
          value={queryParams.status || ''}
          onChange={e => updateParams({ status: e.target.value })}
          sx={{ minWidth: 150 }}
        >
          <MenuItem value=''>{dictionary['shared'].All}</MenuItem>
          {/* Static options for now - can be dynamic later */}
          <MenuItem value='1'>{dictionary['module_3'].incidents.status.underInvestigation}</MenuItem>
          <MenuItem value='2'>{dictionary['module_3'].incidents.status.completed}</MenuItem>
        </TextField>

        <TextField
          select
          size='small'
          label={dictionary['shared'].Type}
          value={queryParams.type || ''}
          onChange={e => updateParams({ type: e.target.value })}
          sx={{ minWidth: 150 }}
        >
          <MenuItem value=''>{dictionary['shared'].All}</MenuItem>
          <MenuItem value='1'>{dictionary['module_3'].incidents.types.incident}</MenuItem>
          <MenuItem value='2'>{dictionary['module_3'].incidents.types.workInjury}</MenuItem>
        </TextField>

        <div className='flex items-center gap-2'>
          <AppReactDatepicker
            selected={queryParams.from ? new Date(queryParams.from) : null}
            onChange={(date: Date | null) => updateParams({ from: date?.toISOString() })}
            placeholderText={dictionary['shared'].FromDate}
            customInput={<TextField size='small' label={dictionary['shared'].FromDate} />}
          />
          <AppReactDatepicker
            selected={queryParams.to ? new Date(queryParams.to) : null}
            onChange={(date: Date | null) => updateParams({ to: date?.toISOString() })}
            placeholderText={dictionary['shared'].ToDate}
            customInput={<TextField size='small' label={dictionary['shared'].ToDate} />}
          />
        </div>
      </div>

      {/* Table Section */}
      <div className='overflow-x-auto'>
        <table className={tableStyles.table}>
          <thead>
            {table.getHeaderGroups().map(headerGroup => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map(header => (
                  <th key={header.id}>
                    {header.isPlaceholder ? null : (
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
                    )}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={columns.length} className='text-center py-10'>
                  {dictionary['shared'].Loading}
                </td>
              </tr>
            ) : data.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className='text-center py-10'>
                  {dictionary['shared'].No_data_available}
                </td>
              </tr>
            ) : (
              table.getRowModel().rows.map(row => (
                <tr key={row.id}>
                  {row.getVisibleCells().map(cell => (
                    <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <TablePagination
        component='div'
        count={meta.totalCount}
        page={queryParams.page - 1}
        onPageChange={(_, page) => updateParams({ page: page + 1 })}
        rowsPerPage={queryParams.pageSize}
        onRowsPerPageChange={e => updateParams({ pageSize: parseInt(e.target.value, 10), page: 1 })}
        labelDisplayedRows={({ from, to, count }) =>
          `${from}-${to} ${dictionary['shared'].of} ${count}`
        }
        labelRowsPerPage={dictionary['shared'].Rows_Per_Page}
      />
    </Card>
  )
}

export default IncidentList
