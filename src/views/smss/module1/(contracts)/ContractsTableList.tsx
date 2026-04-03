'use client'

// React Imports
import { useState, useMemo, useEffect, useRef } from 'react'

import { useParams } from 'next/navigation'

import classNames from 'classnames'
import { Award, FileCheck, FileText, Receipt, Trash2 } from 'lucide-react'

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
import ContractRegisterDialog from './ContractRegisterDialog'

type ContractStatus = 'active' | 'expired' | 'pendingRenewal' | 'cancelled'

type ContractType = 'contractor' | 'supply' | 'maintenance' | 'consulting' | 'service' | 'other'

type ContractDataType = {
  id: number

  contractType: ContractType
  contractorName: string
  contractNumber: string

  startDate: string
  endDate: string

  contractValue?: number

  status: ContractStatus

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

const ContractsTableList = () => {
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

  const contractsTable: ContractDataType[] = [
    {
      id: 1,
      contractType: 'contractor',
      contractorName: 'ABC Company',
      contractNumber: 'CNT-001',
      startDate: '2025-01-01',
      endDate: '2026-01-01',
      contractValue: 50000,
      status: 'active'
    },
    {
      id: 2,
      contractType: 'supply',
      contractorName: 'XYZ Supplier',
      contractNumber: 'CNT-002',
      startDate: '2024-05-01',
      endDate: '2025-05-01',
      contractValue: 20000,
      status: 'expired'
    }
  ]

  const contractTypeMap = {
    contractor: 'Contractor Contract',
    supply: 'Supply Contract',
    maintenance: 'Maintenance Contract',
    consulting: 'Consulting Contract',
    service: 'Service Contract',
    other: 'Other'
  }

  const statusMap = {
    active: {
      label: dictionary['module_1'].contracts.status.valid,
      class: 'bg-green-100 text-green-700'
    },
    expired: {
      label: dictionary['module_1'].contracts.status.expired,
      class: 'bg-red-100 text-red-700'
    },
    pendingRenewal: {
      label: dictionary['module_1'].contracts.status.renewing,
      class: 'bg-yellow-100 text-yellow-700'
    },
    cancelled: {
      label: dictionary['module_1'].contracts.status.cancelled,
      class: 'bg-gray-200 text-gray-700'
    }
  }

  // States
  const [rowSelection, setRowSelection] = useState({})
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [data, setData] = useState<ContractDataType[]>(contractsTable)

  const [globalFilter, setGlobalFilter] = useState('')

  const columnHelper = createColumnHelper<ContractDataType>()

  const columns = useMemo<ColumnDef<ContractDataType, any>[]>(
    () => [
      columnHelper.accessor('contractType', {
        header: dictionary['module_1'].contracts.fields.contractType,
        cell: ({ row }) => <Typography className='font-medium'>{contractTypeMap[row.original.contractType]}</Typography>
      }),

      columnHelper.accessor('contractorName', {
        header: dictionary['module_1'].contracts.fields.contractingParty,
        cell: ({ row }) => <Typography>{row.original.contractorName}</Typography>
      }),

      columnHelper.accessor('contractNumber', {
        header: dictionary['module_1'].contracts.fields.contractNumber,
        cell: ({ row }) => <Typography>{row.original.contractNumber}</Typography>
      }),

      columnHelper.accessor('startDate', {
        header: dictionary['module_1'].contracts.fields.startDate,
        cell: ({ row }) => <Typography>{row.original.startDate}</Typography>
      }),

      columnHelper.accessor('endDate', {
        header: dictionary['module_1'].contracts.fields.endDate,
        cell: ({ row }) => {
          const endDate = new Date(row.original.endDate)
          const now = new Date()

          // ⚠️ Renewal Warning (قبل شهر)
          const diffDays = (endDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)

          return (
            <div className='flex flex-col'>
              <Typography>{row.original.endDate}</Typography>

              {diffDays <= 30 && diffDays > 0 && <span className='text-xs text-orange-600'>Renewal Warning ⚠️</span>}
            </div>
          )
        }
      }),

      columnHelper.accessor('contractValue', {
        header: dictionary['module_1'].contracts.fields.contractValue,
        cell: ({ row }) => (row.original.contractValue ? <Typography>{row.original.contractValue} </Typography> : '-')
      }),

      columnHelper.accessor('status', {
        header: dictionary['module_1'].contracts.fields.status,
        cell: ({ row }) => {
          const status = statusMap[row.original.status]

          return <span className={`px-2 py-1 text-xs rounded-full ${status.class}`}>{status.label}</span>
        }
      }),

      columnHelper.accessor('id', {
        header: dictionary['module_1'].contracts.fields.action,
        cell: ({ row }) => (
          <div className='flex items-center'>
            <OpenDialogOnElementClick
              element={IconButton}
              elementProps={{
                className: 'text-primary',
                children: <i className='ri-edit-box-line text-[22px]' />
              }}
              dialogProps={{ mode: 'edit', data: row.original }}
              dialog={ContractRegisterDialog}
            />

            <OpenDialogOnElementClick
              element={IconButton}
              elementProps={{
                className: 'text-error',
                children: <Trash2 />
              }}
              dialog={ConfirmDialog}
              dialogProps={{
                title: dictionary['module_1'].contracts.actions.deleteTitle,
                description: dictionary['module_1'].contracts.actions.deleteDescription,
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
                <FileText className='w-8 h-8 text-[var(--mui-palette-primary-contrastText)]' />
              </div>
              <div>
                <h1 className='text-3xl font-bold text-[var(--mui-palette-text-primary)]'>
                  {dictionary['module_1'].contracts.title}
                </h1>
              </div>
            </div>
          </div>

          <div className='grid grid-cols-1 gap-5 p-6 pt-0 m-auto flex-1 w-full '>
            <Card sx={{ boxShadow: 0, width: '100%' }}>
              <CardHeader
                title={dictionary['module_1'].contracts.Contracts_List}
                className='flex flex-wrap gap-4'
                action={
                  <div className='flex items-center gap-2'>
                    <DebouncedInput
                      value={globalFilter ?? ''}
                      onChange={value => setGlobalFilter(String(value))}
                      placeholder={dictionary['module_1'].contracts.Search_Contracts}
                      className='min-w-[200px]'
                    />

                    <div className='flex items-center max-sm:flex-col gap-4 max-sm:is-full is-auto'>
                      <OpenDialogOnElementClick
                        element={Button}
                        elementProps={{
                          ...buttonProps(
                            dictionary['module_1'].contracts.actions.register_contract,
                            'primary',
                            'contained'
                          ),
                          className: 'h-full min-w-[140px]'
                        }}
                        dialog={ContractRegisterDialog}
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

export default ContractsTableList
