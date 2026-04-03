'use client'

import { useMemo, useState, useRef, useEffect } from 'react'

// TanStack Table Imports
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  useReactTable,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel
} from '@tanstack/react-table'
import type { ColumnDef, FilterFn } from '@tanstack/react-table'
import { rankItem, type RankingInfo } from '@tanstack/match-sorter-utils'

// MUI Components
import {
  Card,
  CardHeader,
  Typography,
  Button,
  IconButton,
  Rating,
  Chip,
  Avatar,
  TextField,
  type TextFieldProps
} from '@mui/material'

// Icons & Utilities
import classNames from 'classnames'
import { Trash2, UserPlus, FileText, Download } from 'lucide-react'

import tableStyles from '@core/styles/table.module.css'

// Custom Project Components & Contexts
import { useDictionary } from '@/contexts/DictionaryContext'
import OpenDialogOnElementClick from '@/components/dialogs/OpenDialogOnElementClick'
import EmployeeRegisterDialog from './EmployeeRegisterDialog'
import EmployeeMedicalHistoryDialog from './EmployeeMedicalHistoryDialog'
import ConfirmDialog from '@/components/ssmsComponents/ConfirmDialog'
import { useSettings } from '@/@core/hooks/useSettings'
import PrintTableModal from '@/components/ssmsComponents/PritableModal'

// --- Types Definition ---

export type Department =
  | 'production'
  | 'warehouse'
  | 'maintenance'
  | 'transport'
  | 'hr'
  | 'engineering'
  | 'hse'
  | 'training'
  | 'cleaning'
  | 'security'
  | 'labs'
  | 'finance'
  | 'marketing'
  | 'sales'
  | 'other'
export type JobTitle =
  | 'General Manager'
  | 'Manager'
  | 'Supervisor'
  | 'Inspector'
  | 'Engineer'
  | 'Employee'
  | 'Worker'
  | 'HSE_Specialist'
  | 'Other'
export type BloodType = 'A+' | 'A-' | 'B+' | 'B-' | 'O+' | 'O-' | 'AB+' | 'AB-'

export interface EmployeeDataType {
  id: number
  employeeName: string
  employeeId: string
  department: Department
  jobTitle: JobTitle
  hiringDate: string
  nationalId: string
  gender: 'male' | 'female'
  bloodType: BloodType
  healthStatus: 'healthy' | 'ill' | 'chronic'
  drugTest: 'positive' | 'negative'
  performanceRating: number
  avatar?: string
  accidentsCount: number
  records: {
    violationsCount: number

    trainingRecordsCount: number
  }
}

// --- Table Configurations ---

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

// --- Helper Components ---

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

  useEffect(() => {
    setValue(initialValue)
  }, [initialValue])

  useEffect(() => {
    const timeout = setTimeout(() => onChange(value), debounce)

    return () => clearTimeout(timeout)
  }, [value, onChange, debounce])

  return <TextField {...props} value={value} onChange={e => setValue(e.target.value)} size='small' />
}

// --- Main Component ---

const EmployeeTableList = () => {
  const dictionary = useDictionary()
  const tableRef = useRef<HTMLDivElement>(null)
  const { settings } = useSettings()

  const initialData: EmployeeDataType[] = [
    {
      id: 1,
      employeeName: 'محمد أحمد العتيبي',
      employeeId: 'EMP-1001',
      department: 'hse',
      jobTitle: 'Engineer',
      hiringDate: '2023-01-15',
      nationalId: '1023456789',
      gender: 'male',
      bloodType: 'O+',
      healthStatus: 'healthy',
      drugTest: 'negative',
      performanceRating: 4.5,
      records: {
        violationsCount: 0,
        trainingRecordsCount: 5
      },

      accidentsCount: 0
    }
  ]

  const [data] = useState<EmployeeDataType[]>(initialData)
  const [globalFilter, setGlobalFilter] = useState('')

  const columnHelper = createColumnHelper<EmployeeDataType>()

  const columns = useMemo<ColumnDef<EmployeeDataType, any>[]>(
    () => [
      columnHelper.accessor('employeeName', {
        header: dictionary['module_1'].employees.fields.employeeName,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <Avatar src={row.original.avatar} alt={row.original.employeeName} sx={{ width: 35, height: 35 }} />
            <div className='flex flex-col'>
              <Typography className='font-medium text-primary leading-none' variant='body2'>
                {row.original.employeeName}
              </Typography>
              <Typography variant='caption' className='text-gray-500 mt-1'>
                {row.original.employeeId}
              </Typography>
            </div>
          </div>
        )
      }),

      columnHelper.accessor('department', {
        header: dictionary['module_1'].employees.fields.department,
        cell: ({ row }) => (
          <div className='flex flex-col'>
            <Typography variant='body2'>
              {dictionary['module_1'].employees.departments[row.original.department] || row.original.department}
            </Typography>
            <Typography variant='caption' className='text-gray-400'>
              {row.original.jobTitle}
            </Typography>
          </div>
        )
      }),

      columnHelper.accessor('healthStatus', {
        header: dictionary['module_1'].employees.fields.healthStatus,
        cell: ({ row }) => {
          const statusColors: Record<string, any> = {
            healthy: 'success',
            ill: 'warning',
            chronic: 'error'
          }

          return (
            <div className='flex flex-col gap-1 items-start'>
              <Chip
                label={dictionary['module_1'].employees.health[row.original.healthStatus]}
                size='small'
                color={statusColors[row.original.healthStatus]}
                variant={'light' as any}
                sx={{ height: 20, fontSize: '0.7rem' }}
              />
              <Typography variant='caption' className='text-[10px]'>
                {dictionary['module_1'].employees.fields.bloodType}: {row.original.bloodType}
              </Typography>
            </div>
          )
        }
      }),

      columnHelper.accessor('performanceRating', {
        header: dictionary['module_1'].employees.fields.performance,
        cell: ({ row }) => (
          <div className='flex flex-col items-start'>
            <Rating value={row.original.performanceRating} readOnly precision={0.5} size='small' />
            <Typography variant='caption' className='text-[10px] text-gray-400 mt-1'>
              {row.original.drugTest === 'negative' ? ' فحص سليم' : ' فحص إيجابي'}
            </Typography>
          </div>
        )
      }),

      columnHelper.accessor('records', {
        header: dictionary['module_1'].employees.fields.records_and_behavior,
        cell: ({ row }) => (
          <div className='flex flex-wrap gap-1'>
            <Chip
              label={`${row.original.records.violationsCount} مخالفات`}
              size='small'
              variant='outlined'
              color={row.original.records.violationsCount > 0 ? 'error' : 'default'}
            />
            <Chip
              label={`${row.original.records.trainingRecordsCount} دورة`}
              size='small'
              variant='outlined'
              color='info'
            />
          </div>
        )
      }),

      columnHelper.accessor('id', {
        header: dictionary['module_1'].employees.fields.action,
        cell: ({ row }) => (
          <div className='flex items-center gap-1'>
            <OpenDialogOnElementClick
              element={IconButton}
              elementProps={{
                size: 'small',
                className: 'text-primary',
                children: <i className='ri-edit-box-line' />
              }}
              dialogProps={{ mode: 'edit', data: row.original }}
              dialog={EmployeeRegisterDialog}
            />

            <OpenDialogOnElementClick
              element={IconButton}
              elementProps={{
                size: 'small',
                className: 'text-info',
                children: <FileText size={18} />
              }}
              dialogProps={{ data: row.original }}
              dialog={EmployeeMedicalHistoryDialog}
            />

            <OpenDialogOnElementClick
              element={IconButton}
              elementProps={{
                size: 'small',
                className: 'text-error',
                children: <Trash2 size={18} />
              }}
              dialog={ConfirmDialog}
              dialogProps={{
                title: dictionary['module_1'].employees.actions.deleteTitle,
                description: dictionary['module_1'].employees.actions.deleteDescription,
                onConfirm: () => console.log('Delete Record:', row.original.id)
              }}
            />
          </div>
        )
      })
    ],
    [dictionary]
  )

  const table = useReactTable({
    data,
    columns,
    filterFns: { fuzzy: fuzzyFilter },
    state: { globalFilter },

    getRowId: row => row.employeeId,

    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel()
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
        <div className='flex flex-col flex-1 gap-6'>
          {/* Header Section */}
          <div className='text-center px-8 py-4 mb-8 bg-[var(--mui-palette-primary-lighterOpacity)]'>
            <div className='flex justify-start items-center gap-[8px]'>
              <div className='flex items-start justify-center aspect-square w-14 p-3 bg-[var(--mui-palette-primary-main)] rounded-full'>
                <i className='ri-user-settings-fill w-8 h-8 text-[var(--mui-palette-primary-contrastText)] text-2xl' />
              </div>
              <div>
                <h1 className='text-3xl font-bold text-[var(--mui-palette-text-primary)]'>
                  {dictionary['module_1'].employees.title}
                </h1>
              </div>
            </div>
          </div>

          <div className='grid grid-cols-1 gap-5 p-6 pt-0 m-auto flex-1 w-full'>
            <Card sx={{ boxShadow: 0, width: '100%' }}>
              <CardHeader
                title={dictionary['module_1'].employees.list_title}
                className='flex flex-wrap gap-4'
                action={
                  <div className='flex items-center gap-2'>
                    {/* حقل البحث المتطور */}
                    <DebouncedInput
                      value={globalFilter ?? ''}
                      onChange={value => setGlobalFilter(String(value))}
                      placeholder={dictionary['module_1'].employees.search_placeholder}
                      className='min-w-[200px]'
                    />

                    <div className='flex items-center max-sm:flex-col gap-4 is-auto'>
                      {/* زر إضافة موظف جديد */}
                      <OpenDialogOnElementClick
                        element={Button}
                        elementProps={{
                          children: dictionary['module_1'].employees.actions.register,
                          color: 'primary',
                          variant: 'contained',
                          startIcon: <i className='ri-user-add-line' />,
                          className: 'h-full min-w-[140px]'
                        }}
                        dialog={EmployeeRegisterDialog}
                        dialogProps={{}}
                      />

                      {/* زر التصدير / الطباعة */}
                      <OpenDialogOnElementClick
                        element={Button}
                        elementProps={{
                          children: dictionary['shared'].Export,
                          color: 'secondary',
                          variant: 'outlined',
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
                      {table.getRowModel().rows.map(row => (
                        <tr key={row.id} className={classNames({ selected: row.getIsSelected() })}>
                          {row.getVisibleCells().map(cell => (
                            <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>
                          ))}
                        </tr>
                      ))}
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

export default EmployeeTableList
