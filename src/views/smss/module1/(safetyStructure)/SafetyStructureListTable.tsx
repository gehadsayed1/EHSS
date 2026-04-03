'use client'

// React Imports
import { useState, useMemo, useEffect, useRef } from 'react'

import { useParams } from 'next/navigation'

// MUI Imports
import Image from 'next/image'

import Typography from '@mui/material/Typography'

import TextField from '@mui/material/TextField'
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import type { TextFieldProps } from '@mui/material/TextField'

// THird-party Imports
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
import type { ButtonProps } from '@mui/material'
import { Button, IconButton } from '@mui/material'

import { Trash2 } from 'lucide-react'

import type { ThemeColor } from '@core/types'

// Style Imports
import tableStyles from '@core/styles/table.module.css'

import OpenDialogOnElementClick from '@/components/dialogs/OpenDialogOnElementClick'
import { useDictionary } from '@/contexts/DictionaryContext'
import PrintTableModal from '@/components/ssmsComponents/PritableModal'
import SafetyStructureFormModal from './SafetyStructureFormModal'
import CustomAvatar from '@/@core/components/mui/Avatar'
import ConfirmDialog from '@/components/ssmsComponents/ConfirmDialog'

type ProjectListDataType = {
  id: number
  img: string
  hours: string
  totalTask: string
  projectType: string
  projectTitle: string
  progressValue: number
  progressColor: ThemeColor
}

type EmployeeDataType = {
  id: number
  img: string
  employee: string
  date: string
  role: string
}
declare module '@tanstack/table-core' {
  interface FilterFns {
    fuzzy: FilterFn<unknown>
  }
  interface FilterMeta {
    itemRank: RankingInfo
  }
}

// Vars
const projectTable: ProjectListDataType[] = [
  {
    id: 1,
    hours: '18:42',
    progressValue: 78,
    totalTask: '122/240',
    progressColor: 'success',
    projectType: 'React Project',
    projectTitle: 'BGC eCommerce App',
    img: '/images/logos/react-bg.png'
  },
  {
    id: 2,
    hours: '20:42',
    progressValue: 18,
    totalTask: '9/56',
    progressColor: 'error',
    projectType: 'Figma Project',
    projectTitle: 'Falcon Logo Design',
    img: '/images/logos/figma-bg.png'
  },
  {
    id: 3,
    hours: '120:87',
    progressValue: 62,
    totalTask: '290/320',
    progressColor: 'primary',
    projectType: 'VueJs Project',
    projectTitle: 'Dashboard Design',
    img: '/images/logos/vue-bg.png'
  },
  {
    id: 4,
    hours: '89:19',
    progressValue: 8,
    totalTask: '7/63',
    progressColor: 'error',
    projectType: 'Xamarin Project',
    projectTitle: 'Foodista Mobile App',
    img: '/images/icons/mobile-bg.png'
  },
  {
    id: 5,
    hours: '230:10',
    progressValue: 49,
    totalTask: '120/186',
    progressColor: 'warning',
    projectType: 'Python Project',
    projectTitle: 'Dojo React Project',
    img: '/images/logos/python-bg.png'
  },
  {
    id: 6,
    hours: '342:41',
    progressValue: 92,
    totalTask: '99/109',
    progressColor: 'success',
    projectType: 'Sketch Project',
    projectTitle: 'Blockchain Website',
    img: '/images/logos/sketch-bg.png'
  },
  {
    id: 7,
    hours: '12:45',
    progressValue: 88,
    totalTask: '98/110',
    progressColor: 'success',
    projectType: 'HTML Project',
    projectTitle: 'Hoffman Website',
    img: '/images/logos/html-bg.png'
  }
]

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
//const columnHelper = createColumnHelper<ProjectListDataType>()

const SafetyStructureListTable = () => {
  const params = useParams()
  const { lang: locale } = params

  console.log(locale)
  const dictionary = useDictionary()
  const tableRef = useRef<HTMLDivElement>(null)

  const buttonProps = (children: string, color: ThemeColor, variant: ButtonProps['variant']): ButtonProps => ({
    children,
    color,
    variant
  })

  const employeesTable: EmployeeDataType[] = [
    {
      id: 1,
      img: '/images/avatars/1.png',
      employee: 'أحمد علي',
      date: '2026-03-01',
      role: dictionary['module_1'].safetyStructure.roles.safetyManager
    },
    {
      id: 2,
      img: '/images/avatars/1.png',
      employee: 'ساره محمد',
      date: '2026-02-20',
      role: dictionary['module_1'].safetyStructure.roles.safetySpecialist
    },
    {
      id: 3,
      img: '/images/avatars/1.png',
      employee: 'خالد حسن',
      date: '2026-01-15',
      role: dictionary['module_1'].safetyStructure.roles.safetyEngineer
    }
  ]

  // States
  const [rowSelection, setRowSelection] = useState({})
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [data, setData] = useState(...[employeesTable])
  const [globalFilter, setGlobalFilter] = useState('')
  const columnHelper = createColumnHelper<EmployeeDataType>()

  const columns = useMemo<ColumnDef<EmployeeDataType, any>[]>(
    () => [
      columnHelper.accessor('img', {
        header: dictionary['module_1'].safetyStructure.fields.employeeImage,
        cell: ({ row }) => {
          return (
            <Image width={48} height={48} alt='Image Employee' className='rounded-[200px]' src={row.original.img} />
          )
        }
      }),
      columnHelper.accessor('employee', {
        header: dictionary['module_1'].safetyStructure.Employee,
        cell: ({ row }) => {
          return (
            <Typography className='font-medium' color='text.primary'>
              {row.original.employee}
            </Typography>
          )
        }
      }),
      columnHelper.accessor('date', {
        header: dictionary['module_1'].safetyStructure.Date,
        cell: ({ row }) => <Typography color='text.primary'>{row.original.date}</Typography>
      }),
      columnHelper.accessor('role', {
        header: dictionary['module_1'].safetyStructure.Role,
        cell: ({ row }) => (
          <div className='flex flex-col gap-1'>
            <Typography color='text.primary'>{`${row.original.role}`}</Typography>
          </div>
        )
      }),
      columnHelper.accessor('id', {
        header: dictionary['module_1'].safetyStructure.Action,
        cell: ({ row }) => (
          <div className='flex items-center'>
            <OpenDialogOnElementClick
              element={IconButton}
              elementProps={{
                onClick: () => {},
                className: 'text-primary',
                children: <i className='ri-edit-box-line text-[22px] text-textSecondary' />
              }}
              dialog={SafetyStructureFormModal}
              dialogProps={{ mode: 'edit' }}
            />

            <OpenDialogOnElementClick
              element={IconButton}
              elementProps={{
                onClick: () => {},
                className: 'text-error',
                children: <Trash2 />
              }}
              dialog={ConfirmDialog}
              dialogProps={{
                title: locale == 'ar' ? 'إزالة موظف' : 'Remove Employee',
                description:
                  locale == 'ar' ? ' هل أنت متأكد من إزالة هذا الموظف ؟' : 'Are You Sure to remove this employee ?',
                onConfirm: () => console.log('clicked'),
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
    <Card sx={{ boxShadow: 0, width: '100%' }}>
      <CardHeader
        title={dictionary['module_1'].safetyStructure.Employees_List}
        className='flex flex-wrap gap-4'
        action={
          <div className='flex items-center gap-2'>
            <DebouncedInput
              value={globalFilter ?? ''}
              onChange={value => setGlobalFilter(String(value))}
              placeholder={dictionary['module_1'].safetyStructure.Search_Employees}
              className='min-w-[200px]'
            />

            <div className='flex items-center max-sm:flex-col gap-4 max-sm:is-full is-auto'>
              <OpenDialogOnElementClick
                element={Button}
                elementProps={{
                  ...buttonProps(dictionary['module_1'].safetyStructure.Add_New_Employee, 'primary', 'contained'),
                  className: 'h-full min-w-[140px]'
                }}
                dialog={SafetyStructureFormModal}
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
      </div>
    </Card>
  )
}

export default SafetyStructureListTable
