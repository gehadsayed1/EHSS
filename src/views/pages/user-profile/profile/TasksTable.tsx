'use client'

// React Imports
import { useMemo, useState } from 'react'

// MUI Imports
import AvatarGroup from '@mui/material/AvatarGroup'
import Typography from '@mui/material/Typography'
import LinearProgress from '@mui/material/LinearProgress'
import Card from '@mui/material/Card'
import Checkbox from '@mui/material/Checkbox'
import CardHeader from '@mui/material/CardHeader'
import TablePagination from '@mui/material/TablePagination'
import Chip from '@mui/material/Chip'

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
import { MenuItem, TextField } from '@mui/material'

import type { ProjectTableRowType } from '@/types/pages/profileTypes'

// Component Imports
import OptionMenu from '@core/components/option-menu'
import CustomAvatar from '@core/components/mui/Avatar'

// Style Imports
import tableStyles from '@core/styles/table.module.css'
import type { TasksType } from '@/types/smss/userProfileTypes'
import { useDictionary } from '@/contexts/DictionaryContext'

declare module '@tanstack/table-core' {
  interface FilterFns {
    fuzzy: FilterFn<unknown>
  }
  interface FilterMeta {
    itemRank: RankingInfo
  }
}

// 🔍 Fuzzy Filter
const fuzzyFilter: FilterFn<any> = (row, columnId, value, addMeta) => {
  const itemRank = rankItem(row.getValue(columnId), value)

  addMeta({ itemRank })

  return itemRank.passed
}

// 📊 Helpers
const statusToProgress = (status: number) => {
  switch (status) {
    case 0:
      return 10
    case 1:
      return 60
    case 2:
      return 100
    default:
      return 0
  }
}

// Column Helper
const columnHelper = createColumnHelper<TasksType>()

const TasksTable = ({ tasks }: { tasks?: TasksType[] }) => {
  const dictionary = useDictionary()

  const statusConfig = {
    0: { label: dictionary['profile'].tasks.pending, color: 'warning' },
    1: { label: dictionary['profile'].tasks.inProgress, color: 'primary' },
    2: { label: dictionary['profile'].tasks.completed, color: 'success' }
  } as const

  // States
  const [rowSelection, setRowSelection] = useState({})
  const [globalFilter, setGlobalFilter] = useState('')

  // ✅ Data from props (fixed)
  const data = useMemo(() => tasks ?? [], [tasks])

  // Columns
  const columns = useMemo<ColumnDef<TasksType, any>[]>(
    () => [
      {
        id: 'select',
        header: ({ table }) => (
          <Checkbox
            checked={table.getIsAllRowsSelected()}
            indeterminate={table.getIsSomeRowsSelected()}
            onChange={table.getToggleAllRowsSelectedHandler()}
          />
        ),
        cell: ({ row }) => (
          <Checkbox
            checked={row.getIsSelected()}
            disabled={!row.getCanSelect()}
            indeterminate={row.getIsSomeSelected()}
            onChange={row.getToggleSelectedHandler()}
          />
        )
      },

      // 🧠 Project
      columnHelper.accessor('title', {
        header: dictionary['profile'].tasks.task,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <CustomAvatar src={row.original.avatar} size={34} />
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.title}
              </Typography>
              <Typography variant='body2'>{row.original.subtitle}</Typography>
            </div>
          </div>
        )
      }),

      // 👤 Leader
      columnHelper.accessor('leader', {
        header: dictionary['profile'].tasks.leader,
        cell: ({ row }) => <Typography color='text.primary'>{row.original.leader}</Typography>
      }),

      // 👥 Team
      columnHelper.accessor('avatarGroup', {
        header: dictionary['profile'].tasks.team,
        cell: ({ row }) => (
          <AvatarGroup max={4} className='flex items-center pull-up'>
            {row.original.avatarGroup.map((avatar, index) => (
              <CustomAvatar key={index} src={avatar} size={26} />
            ))}
          </AvatarGroup>
        ),
        enableSorting: false
      }),

      // 📊 Progress + Status
      columnHelper.accessor('status', {
        header: dictionary['profile'].tasks.progress,
        cell: ({ row }) => {
          const progress = statusToProgress(row.original.status)
          const status = statusConfig[row.original.status as 0 | 1 | 2]

          return (
            <div className='flex flex-col gap-1 min-w-[140px]'>
              <div className='flex items-center gap-2'>
                <LinearProgress color='primary' value={progress} variant='determinate' className='flex-1' />
                <Typography variant='body2'>{`${progress}%`}</Typography>
              </div>

              <Chip label={status?.label} color={status?.color} size='small' variant='tonal' />
            </div>
          )
        }
      }),

      // ⚙️ Actions
      columnHelper.accessor('actions', {
        header: dictionary['profile'].tasks.actions,
        cell: ({ row }) => (
          <div className='flex items-center gap-2'>
            <i
              className='ri-eye-line cursor-pointer text-textSecondary hover:text-primary text-lg'
              title='Details'
              onClick={() => console.log('Details', row.original.id)}
            />

            <i
              className='ri-edit-line cursor-pointer text-textSecondary hover:text-info text-lg'
              title='Edit'
              onClick={() => console.log('Edit', row.original.id)}
            />

            <i
              className='ri-archive-line cursor-pointer text-textSecondary hover:text-warning text-lg'
              title='Archive'
              onClick={() => console.log('Archive', row.original.id)}
            />

            <i
              className='ri-delete-bin-line cursor-pointer text-error hover:opacity-80 text-lg'
              title='Delete'
              onClick={() => console.log('Delete', row.original.id)}
            />
          </div>
        ),
        enableSorting: false
      })
    ],
    []
  )

  ////// FILTERS

  const [leaderFilter, setLeaderFilter] = useState<string>('all')
  const [statusFilter, setStatusFilter] = useState<string>('all')

  const leaders = useMemo(() => {
    const all = data.map(item => item.leader)

    return ['all', ...Array.from(new Set(all))]
  }, [data])

  const filteredData = useMemo(() => {
    return data.filter(item => {
      const matchLeader = leaderFilter === 'all' || item.leader === leaderFilter

      const matchStatus = statusFilter === 'all' || item.status === Number(statusFilter)

      const matchSearch = item.title.toLowerCase().includes(globalFilter.toLowerCase())

      return matchLeader && matchStatus && matchSearch
    })
  }, [data, leaderFilter, statusFilter, globalFilter])

  // Table Instance
  const table = useReactTable({
    data: filteredData,
    columns,
    filterFns: { fuzzy: fuzzyFilter },
    state: { rowSelection, globalFilter },
    initialState: {
      pagination: { pageSize: 5 }
    },
    enableRowSelection: true,
    globalFilterFn: fuzzyFilter,
    onRowSelectionChange: setRowSelection,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
    getFacetedMinMaxValues: getFacetedMinMaxValues()
  })

  return (
    <Card>
      <CardHeader
        title={dictionary['profile'].tasks.tasks}
        action={
          <div className='flex flex-wrap items-center gap-3'>
            {/* 🔍 Search */}
            <TextField
              size='small'
              placeholder={dictionary['profile'].tasks.searchTask}
              value={globalFilter}
              onChange={e => setGlobalFilter(e.target.value)}
            />

            {/* 👤 Leader Filter */}
            <TextField select size='small' value={leaderFilter} onChange={e => setLeaderFilter(e.target.value)}>
              {leaders.map(leader => (
                <MenuItem key={leader} value={leader}>
                  {leader === 'all' ? dictionary['profile'].tasks.allLeaders : leader}
                </MenuItem>
              ))}
            </TextField>

            {/* 📊 Status Filter */}
            <TextField select size='small' value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
              <MenuItem value='all'>{dictionary['profile'].tasks.allStatus}</MenuItem>
              <MenuItem value='0'>{dictionary['profile'].tasks.pending} </MenuItem>
              <MenuItem value='1'>{dictionary['profile'].tasks.inProgress} </MenuItem>
              <MenuItem value='2'>{dictionary['profile'].tasks.completed} </MenuItem>
            </TextField>
          </div>
        }
      />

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
            {table.getRowModel().rows.length === 0 ? (
              <tr>
                <td colSpan={table.getVisibleFlatColumns().length} className='text-center'>
                  No data available
                </td>
              </tr>
            ) : (
              table.getRowModel().rows.map(row => (
                <tr key={row.id} className={classnames({ selected: row.getIsSelected() })}>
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
        rowsPerPageOptions={[5, 10, 25]}
        component='div'
        className='border-bs'
        count={table.getFilteredRowModel().rows.length}
        rowsPerPage={table.getState().pagination.pageSize}
        page={table.getState().pagination.pageIndex}
        onPageChange={(_, page) => table.setPageIndex(page)}
        onRowsPerPageChange={e => table.setPageSize(Number(e.target.value))}
        labelDisplayedRows={({ from, to, count }) => `${from}-${to} ${dictionary['shared'].of} ${count}`}
        labelRowsPerPage={dictionary['shared'].Rows_Per_Page}
      />
    </Card>
  )
}

export default TasksTable
