'use client'

// React Imports
import { useState, useMemo, useEffect, useRef } from 'react'

import { useParams } from 'next/navigation'

import classNames from 'classnames'
import { Award, Trash2 } from 'lucide-react'

// MUI Imports
import Typography from '@mui/material/Typography'

import TextField from '@mui/material/TextField'
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import type { TextFieldProps } from '@mui/material/TextField'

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
import type { ButtonProps } from '@mui/material'
import { Button, IconButton } from '@mui/material'

import { useSettings } from '@/@core/hooks/useSettings'
import { useDictionary } from '@/contexts/DictionaryContext'

import type { ThemeColor } from '@core/types'

// Style Imports
import tableStyles from '@core/styles/table.module.css'

import OpenDialogOnElementClick from '@/components/dialogs/OpenDialogOnElementClick'

import PrintTableModal from '@/components/ssmsComponents/PritableModal'
import ConfirmDialog from '@/components/ssmsComponents/ConfirmDialog'
import LicenseRegisterDialog from './LicenseRegisterDialog'

type LicenseStatus = 'active' | 'expired' | 'pending' | 'cancelled'

type LicenseDataType = {
  id: number

  type: string
  number: string
  issuer: string
  expiryDate: string
  status: LicenseStatus

  issueDate?: string
  renewalDate?: string

  attachments?: string[]
}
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

const LicensesTableList = () => {
  const dictionary = useDictionary()
  const { settings } = useSettings()

  const params = useParams()
  const { lang: locale } = params

  console.log(locale)

  const tableRef = useRef<HTMLDivElement>(null)

  const buttonProps = (children: string, color: ThemeColor, variant: ButtonProps['variant']): ButtonProps => ({
    children,
    color,
    variant
  })

  const licensesTable: LicenseDataType[] = [
    {
      id: 1,
      type: 'Civil Defense License',
      number: 'CD-12345',
      issuer: 'Civil Defense Authority',
      expiryDate: '2026-05-01',
      status: 'active'
    },
    {
      id: 2,
      type: 'Environmental License',
      number: 'ENV-98765',
      issuer: 'Environmental Agency',
      expiryDate: '2025-12-15',
      status: 'expired'
    },
    {
      id: 3,
      type: 'Fire System License',
      number: 'FS-45678',
      issuer: 'Fire Department',
      expiryDate: '2026-01-20',
      status: 'pending'
    }
  ]

  const statusMap = {
    active: {
      label: dictionary['module_1'].licenses.status.active,
      class: 'bg-green-100 text-green-700'
    },
    expired: {
      label: dictionary['module_1'].licenses.status.expired,
      class: 'bg-red-100 text-red-700'
    },
    pending: {
      label: dictionary['module_1'].licenses.status.pending,
      class: 'bg-yellow-100 text-yellow-700'
    },
    cancelled: {
      label: dictionary['module_1'].licenses.status.cancelled,
      class: 'bg-gray-200 text-gray-700'
    }
  }

  // States
  const [rowSelection, setRowSelection] = useState({})
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  //const [data, setData] = useState(...[employeesTable])
  const [data, setData] = useState(...[licensesTable])

  const [globalFilter, setGlobalFilter] = useState('')

  //const columnHelper = createColumnHelper<EmployeeDataType>()
  const columnHelper = createColumnHelper<LicenseDataType>()

  const columns = useMemo<ColumnDef<LicenseDataType, any>[]>(
    () => [
      columnHelper.accessor('type', {
        header: dictionary['module_1'].licenses.fields.type,
        cell: ({ row }) => <Typography className='font-medium'>{row.original.type}</Typography>
      }),

      columnHelper.accessor('number', {
        header: dictionary['module_1'].licenses.fields.number,
        cell: ({ row }) => <Typography>{row.original.number}</Typography>
      }),

      columnHelper.accessor('issuer', {
        header: dictionary['module_1'].licenses.fields.issuer,
        cell: ({ row }) => <Typography>{row.original.issuer}</Typography>
      }),

      columnHelper.accessor('expiryDate', {
        header: dictionary['module_1'].licenses.fields.expiryDate,
        cell: ({ row }) => <Typography>{row.original.expiryDate}</Typography>
      }),

      columnHelper.accessor('status', {
        header: dictionary['module_1'].licenses.fields.status,
        cell: ({ row }) => {
          const status = statusMap[row.original.status]

          return <span className={`px-2 py-1 text-xs rounded-full ${status.class}`}>{status.label}</span>
        }
      }),

      columnHelper.accessor('id', {
        header: 'Action',
        cell: ({ row }) => (
          <div className='flex items-center'>
            {/* Edit */}
            <OpenDialogOnElementClick
              element={IconButton}
              elementProps={{
                className: 'text-primary',
                children: <i className='ri-edit-box-line text-[22px]' />
              }}
              dialogProps={{ mode: 'edit', data: row.original }}
              dialog={LicenseRegisterDialog}
            />

            {/* Delete */}
            <OpenDialogOnElementClick
              element={IconButton}
              elementProps={{
                className: 'text-error',
                children: <Trash2 />
              }}
              dialog={ConfirmDialog}
              dialogProps={{
                title: dictionary['module_1'].licenses.actions.deleteTitle,
                description: dictionary['module_1'].licenses.actions.deleteDescription,
                onConfirm: () => console.log('delete', row.original.id),
                icon: Trash2,
                btnColor: 'error'
              }}
            />
          </div>
        )
      })
    ],
    []
  )

  const table = useReactTable({
    data,
    columns,
    filterFns: {
      fuzzy: fuzzyFilter
    },
    state: {
      rowSelection,
      globalFilter
    },
    initialState: {
      pagination: {
        pageSize: 7
      }
    },
    enableRowSelection: true, //enable row selection for all rows
    // enableRowSelection: row => row.original.age > 18, // or enable row selection conditionally per row
    globalFilterFn: fuzzyFilter,
    onRowSelectionChange: setRowSelection,
    getCoreRowModel: getCoreRowModel(),
    onGlobalFilterChange: setGlobalFilter,
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
    getFacetedMinMaxValues: getFacetedMinMaxValues()
  })

  return (
    <div className='flex bs-full justify-center'>
      <div
        className={classNames(
          'flex bs-full items-start justify-center flex-1 relative md:!min-is-[unset] [background:var(--c1-bg-linear)]',
          {
            'border-ie': settings.skin === 'bordered'
          }
        )}
      >
        <div className='flex flex-1 flex-col'>
          <div className='text-center px-8 py-4 mb-8 bg-[var(--mui-palette-primary-lighterOpacity)]'>
            <div className='flex justify-start items-center gap-[8px]'>
              <div className='flex items-start justify-center aspect-square w-14 p-3 bg-[var(--mui-palette-primary-main)] rounded-full'>
                <Award className='w-8 h-8 text-[var(--mui-palette-primary-contrastText)]' />
              </div>
              <div>
                <h1 className='text-3xl font-bold text-[var(--mui-palette-text-primary)]'>
                  {dictionary['module_1'].licenses.title}
                </h1>
              </div>
            </div>
          </div>

          <div className='grid grid-cols-1 gap-5 p-6 pt-0 m-auto flex-1 w-full '>
            <Card sx={{ boxShadow: 0, width: '100%' }}>
              <CardHeader
                title={dictionary['module_1'].licenses.Licenses_List}
                className='flex flex-wrap gap-4'
                action={
                  <div className='flex items-center gap-2'>
                    <DebouncedInput
                      value={globalFilter ?? ''}
                      onChange={value => setGlobalFilter(String(value))}
                      placeholder={dictionary['module_1'].licenses.Search_Licenses}
                      className='min-w-[200px]'
                    />

                    <div className='flex items-center max-sm:flex-col gap-4 max-sm:is-full is-auto'>
                      <OpenDialogOnElementClick
                        element={Button}
                        elementProps={{
                          ...buttonProps(
                            dictionary['module_1'].licenses.actions.register_license,
                            'primary',
                            'contained'
                          ),
                          className: 'h-full min-w-[140px]'
                        }}
                        dialog={LicenseRegisterDialog}
                        dialogProps={{}}
                      />
                      <OpenDialogOnElementClick
                        element={Button}
                        elementProps={{
                          ...buttonProps(dictionary['shared'].Export, 'secondary', 'outlined'),
                          startIcon: <i className='ri-upload-2-line' />,
                          className: 'h-full min-w-[140px]'
                        }}
                        dialog={PrintTableModal}
                        dialogProps={{ tableRef: tableRef }}
                      />
                    </div>
                  </div>
                }
              />
              <div className='overflow-x-auto' ref={tableRef}>
                <table className={tableStyles.table}>
                  <thead>
                    {table.getHeaderGroups().map(headerGroup => (
                      <tr key={headerGroup.id}>
                        {headerGroup.headers.map(header => (
                          <th key={header.id}>
                            {header.isPlaceholder ? null : (
                              <>
                                <div
                                  className={classNames({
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
                          {dictionary['shared'].No_data_available}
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
                            <tr key={row.id} className={classNames({ selected: row.getIsSelected() })}>
                              {row.getVisibleCells().map(cell => (
                                <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>
                              ))}
                            </tr>
                          )
                        })}
                    </tbody>
                  )}
                </table>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}

export default LicensesTableList
