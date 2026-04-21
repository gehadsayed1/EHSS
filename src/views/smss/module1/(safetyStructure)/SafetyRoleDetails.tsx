'use client'

// React
import { useMemo, useCallback } from 'react'

import { useState, useEffect, useRef } from 'react'

import { useRouter, useParams } from 'next/navigation'

// MUI
import {
  Card,
  CardHeader,
  Typography,
  TextField,
  TablePagination,
  Button,
  Box,
  IconButton,
  Tooltip
} from '@mui/material'

// Table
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

import classnames from 'classnames'
import { rankItem } from '@tanstack/match-sorter-utils'

// Hooks & Services
import type { TextFieldProps } from '@mui/material/TextField'

import safetyPolicyService from '@/services/(companyDataModule)/safetyPolicyServices'
import { useDictionary } from '@/contexts/DictionaryContext'

// Styles
import tableStyles from '@core/styles/table.module.css'
import { useEmployeeAssignments } from '@/hooks/useEmployeeAssignments'
import { employeeSafetyService } from '@/services/(companyDataModule)/safetyStructureService'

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
  const hasMounted = useRef(false)

  useEffect(() => setValue(initialValue), [initialValue])

  useEffect(() => {
    if (!hasMounted.current) {
      hasMounted.current = true

      return
    }

    const timeout = setTimeout(() => onChange(value), debounce)

    return () => clearTimeout(timeout)
  }, [value])

  return <TextField {...props} value={value} onChange={e => setValue(e.target.value)} size='small' />
}

// Table Helper
const columnHelper = createColumnHelper<any>()

const SafetyRoleDetails = ({ id }: { id: string }) => {
  const router = useRouter()
  const dictionary = useDictionary()

  const roleId = id

  const {
    data,
    loading,
    meta,
    params: queryParams,
    updateParams,
    refetch
  } = useEmployeeAssignments({
    roleId: Number(roleId),
    Page: 1,
    PageSize: 10
  })

  // 🔥 Actions
  const handleEnd = async (assignmentId: number) => {
    await employeeSafetyService.endAssignment(assignmentId)
    refetch()
  }

  const handleViewRoles = async (employeeId: string) => {
    const res = await employeeSafetyService.getEmployeeRoles(employeeId)

    console.log(res.data)
  }

  const columns = useMemo(
    () => [
      columnHelper.accessor('employeeName', {
        header: 'Employee',
        cell: info => <Typography>{info.getValue()}</Typography>
      }),
      columnHelper.accessor('departmentName', {
        header: 'Department',
        cell: info => <Typography>{info.getValue()}</Typography>
      }),
      columnHelper.accessor('isActive', {
        header: 'Status',
        cell: ({ row }) => <Typography>{row.original.isActive ? 'Active' : 'Inactive'}</Typography>
      }),
      columnHelper.display({
        id: 'actions',
        header: 'Actions',
        cell: ({ row }) => (
          <div className='flex gap-2' onClick={e => e.stopPropagation()}>
            <Tooltip title='Employee Roles'>
              <IconButton onClick={() => handleViewRoles(row.original.employeeId)}>
                <i className='ri-eye-line' />
              </IconButton>
            </Tooltip>

            <Tooltip title='End Assignment'>
              <IconButton onClick={() => handleEnd(row.original.assignmentId)}>
                <i className='ri-close-circle-line text-error' />
              </IconButton>
            </Tooltip>
          </div>
        )
      })
    ],
    []
  )

  const table = useReactTable({
    data,
    columns,
    manualPagination: true,

    filterFns: {
      fuzzy: fuzzyFilter
    },

    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel()
  })

  const handleSearch = useCallback(
    (value: string | number) => {
      updateParams({ SearchTerm: String(value), Page: 1 })
    },
    [updateParams]
  )

  return (
    <Card sx={{ boxShadow: 0 }}>
      <CardHeader
        title={
          <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
            {/* 🔝 Top Row */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
              {/* 🔙 Back */}
              <IconButton
                onClick={() => router.back()}
                sx={{
                  bgcolor: 'action.hover',
                  border: '1px solid',
                  borderColor: 'divider'
                }}
              >
                <i className='ri-arrow-left-line' />
              </IconButton>

              {/* 🏷 Title */}
              <Typography variant='h5' fontWeight={700}>
                {dictionary['module_1'].safetyRoles.Employees_List}
              </Typography>
            </Box>

            {/* 🔍 Search Row */}
            <Box sx={{ display: 'flex', gap: 2 }}>
              <DebouncedInput
                value={queryParams.SearchTerm ?? ''}
                onChange={handleSearch}
                placeholder={dictionary['shared'].Search || 'Search...'}
                fullWidth
              />
            </Box>
          </Box>
        }
      />

      <Box
        sx={{
          borderRadius: 0.2,
          border: '1px solid',
          borderColor: 'divider',

          overflow: 'hidden'
        }}
      >
        <div
          className='overflow-x-auto'
          style={{
            border: '1px solid var(--mui-palette-divider)',
            borderRadius: 6,
            overflow: 'hidden'
          }}
        >
          <table className={tableStyles.table}>
            <thead style={{ background: 'var(--mui-palette-background-default)' }}>
              {table.getHeaderGroups().map(headerGroup => (
                <tr key={headerGroup.id}>
                  {headerGroup.headers.map(header => (
                    <th key={header.id} style={{ backgroundColor: 'var(--mui-palette-background-paper)' }}>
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
                    {dictionary['shared'].loading}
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
                  <tr
                    key={row.id}
                    style={{
                      borderBottom: '1px solid var(--mui-palette-divider)',
                      transition: 'background 0.15s',
                      cursor: 'pointer'
                    }}
                    onMouseEnter={e => (e.currentTarget.style.background = 'var(--mui-palette-action-hover)')}
                    onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                  >
                    {row.getVisibleCells().map(cell => (
                      <td
                        key={cell.id}
                        onClick={e => {
                          if (cell.column.id === 'actions') {
                            e.stopPropagation()
                          }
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
        </div>

        <TablePagination
          component='div'
          count={meta.totalCount}
          page={meta.page - 1}
          rowsPerPage={meta.pageSize}
          onPageChange={(_, page) => updateParams({ Page: page + 1 })}
          onRowsPerPageChange={e => updateParams({ PageSize: Number(e.target.value), Page: 1 })}
        />
      </Box>
    </Card>
  )
}

export default SafetyRoleDetails
