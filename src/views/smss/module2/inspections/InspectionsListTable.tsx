'use client'

// React Imports
import { useState, useMemo, useEffect, useRef } from 'react'

import { useParams } from 'next/navigation'

import html2canvas from 'html2canvas'
import jsPDF from 'jspdf'

// MUI Imports
import Typography from '@mui/material/Typography'
import LinearProgress from '@mui/material/LinearProgress'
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
import { Button, Chip, IconButton, TablePagination } from '@mui/material'

import type { ThemeColor } from '@core/types'

// Component Imports
import CustomAvatar from '@core/components/mui/Avatar'

// Style Imports
import tableStyles from '@core/styles/table.module.css'
import SafetyPolicyFormTabs from './InspectionForm'
import OpenDialogOnElementClick from '@/components/dialogs/OpenDialogOnElementClick'
import { useDictionary } from '@/contexts/DictionaryContext'
import PrintTableModal from '@/components/ssmsComponents/PritableModal'
import type { InspectionDataType } from '@/services/operationsSafetyServices'
import { deleteInspection, getInspections } from '@/services/operationsSafetyServices'
import InspectionForm from './InspectionForm'

// type InspectionResponseDataType {
//   id: number
//   inspectionNumber: string
//   type: string
//   location: string
//   Inspector: string
//   date: string
//   status: string
// }
// type InspectionDataType = {
//   id: number
//   inspectionNumber: string
//   type: string
//   location: string
//   inspector: string
//   date: string
//   status: string
// }

declare module '@tanstack/table-core' {
  interface FilterFns {
    fuzzy: FilterFn<unknown>
  }
  interface FilterMeta {
    itemRank: RankingInfo
  }
}

// const inspectionsTable: InspectionDataType[] = [
//   {
//     id: 1,
//     inspectionNumber: 'INS-001',
//     type: 'Safety Guidelines',
//     location: 'Warehouse A',
//     inspector: 'Ahmed Ali',
//     date: '2026-03-01',
//     status: 'Completed'
//   },
//   {
//     id: 2,
//     inspectionNumber: 'INS-002',
//     type: 'HR Compliance',
//     location: 'Head Office',
//     inspector: 'Sara Mohamed',
//     date: '2026-02-20',
//     status: 'In Progress'
//   },
//   {
//     id: 3,
//     inspectionNumber: 'INS-003',
//     type: 'Data Privacy',
//     location: 'IT Department',
//     inspector: 'Omar Hassan',
//     date: '2026-01-15',
//     status: 'Pending'
//   }
// ]

// Vars
// const projectTable: ProjectListDataType[] = [
//   {
//     id: 1,
//     hours: '18:42',
//     progressValue: 78,
//     totalTask: '122/240',
//     progressColor: 'success',
//     projectType: 'React Project',
//     projectTitle: 'BGC eCommerce App',
//     img: '/images/logos/react-bg.png'
//   },
//   {
//     id: 2,
//     hours: '20:42',
//     progressValue: 18,
//     totalTask: '9/56',
//     progressColor: 'error',
//     projectType: 'Figma Project',
//     projectTitle: 'Falcon Logo Design',
//     img: '/images/logos/figma-bg.png'
//   },
//   {
//     id: 3,
//     hours: '120:87',
//     progressValue: 62,
//     totalTask: '290/320',
//     progressColor: 'primary',
//     projectType: 'VueJs Project',
//     projectTitle: 'Dashboard Design',
//     img: '/images/logos/vue-bg.png'
//   },
//   {
//     id: 4,
//     hours: '89:19',
//     progressValue: 8,
//     totalTask: '7/63',
//     progressColor: 'error',
//     projectType: 'Xamarin Project',
//     projectTitle: 'Foodista Mobile App',
//     img: '/images/icons/mobile-bg.png'
//   },
//   {
//     id: 5,
//     hours: '230:10',
//     progressValue: 49,
//     totalTask: '120/186',
//     progressColor: 'warning',
//     projectType: 'Python Project',
//     projectTitle: 'Dojo React Project',
//     img: '/images/logos/python-bg.png'
//   },
//   {
//     id: 6,
//     hours: '342:41',
//     progressValue: 92,
//     totalTask: '99/109',
//     progressColor: 'success',
//     projectType: 'Sketch Project',
//     projectTitle: 'Blockchain Website',
//     img: '/images/logos/sketch-bg.png'
//   },
//   {
//     id: 7,
//     hours: '12:45',
//     progressValue: 88,
//     totalTask: '98/110',
//     progressColor: 'success',
//     projectType: 'HTML Project',
//     projectTitle: 'Hoffman Website',
//     img: '/images/logos/html-bg.png'
//   }
// ]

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

const InspectionsListTable = () => {
  const dictionary = useDictionary()
  const tableRef = useRef<HTMLDivElement>(null)

  const buttonProps = (children: string, color: ThemeColor, variant: ButtonProps['variant']): ButtonProps => ({
    children,
    color,
    variant
  })

  // States
  const [rowSelection, setRowSelection] = useState({})
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [data, setData] = useState<InspectionDataType[]>([])
  const [globalFilter, setGlobalFilter] = useState('')
  const columnHelper = createColumnHelper<InspectionDataType>()

  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: 5
  })

  const [totalCount, setTotalCount] = useState(0)

  const fetchInspections = async () => {
    try {
      const response = await getInspections({
        Page: pagination.pageIndex + 1,
        PageSize: pagination.pageSize,
        SearchTerm: globalFilter
      })

      setData(response.items)
      setTotalCount(response.totalCount || 0)
    } catch (error) {
      console.error('Failed to fetch inspections', error)
    }
  }

  console.log(pagination)

  useEffect(() => {
    fetchInspections()
  }, [globalFilter, pagination.pageIndex, pagination.pageSize])

  const handleDeleteInspection = async (id: string) => {
    try {
      await deleteInspection(id)
      fetchInspections()
    } catch (error) {
      console.error('Failed to delete inspection', error)
    }
  }

  const EditButton = ({ onClick }: { onClick?: () => void }) => (
    <IconButton onClick={onClick}>
      <i className='ri-edit-box-line text-textSecondary' />
    </IconButton>
  )

  const columns = useMemo<ColumnDef<InspectionDataType, any>[]>(
    () => [
      columnHelper.accessor('inspectionNumber', {
        header: dictionary['module_2'].inspections['inspection-number'],
        cell: ({ row }) => {
          return (
            <Typography className='font-medium' color='text.primary'>
              {row.original.inspectionNumber}
            </Typography>
          )
        }
      }),
      columnHelper.accessor('templateName', {
        header: dictionary['module_2'].inspections['template-name'],
        cell: ({ row }) => <Typography color='text.primary'>{row.original.templateName}</Typography>
      }),
      columnHelper.accessor('locationAr', {
        header: dictionary['module_2'].inspections['inspection-location'],
        cell: ({ row }) => <Typography color='text.primary'>{row.original.locationAr}</Typography>
      }),
      columnHelper.accessor('inspectorName', {
        header: dictionary['module_2'].inspections['inspection-inspector'],
        cell: ({ row }) => <Typography color='text.primary'>{row.original.inspectorName}</Typography>
      }),
      columnHelper.accessor('scheduledDate', {
        header: dictionary['module_2'].inspections['scheduled-date'],
        cell: ({ row }) => {
          const date = new Date(row.original.scheduledDate)

          return (
            <Typography color='text.primary'>
              {date.toLocaleString('en-EG', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
                hour12: true
              })}
            </Typography>
          )
        }
      }),
      columnHelper.accessor('statusNameAr', {
        header: dictionary['module_2'].inspections['inspection-status'],
        cell: ({ row }) => <Chip label={row.original.statusNameAr} size='medium' variant='outlined' />
      }),
      columnHelper.display({
        id: 'action',
        header: 'Action',
        cell: ({ row }) => (
          <div className='flex items-center'>
            <OpenDialogOnElementClick
              element={EditButton}
              elementProps={{}}
              dialog={InspectionForm}
              dialogProps={{ mode: 'edit', initialData: row.original, onSuccess: () => fetchInspections() }}
            />

            <IconButton onClick={() => handleDeleteInspection(row.original.id)}>
              <i className='ri-delete-bin-7-line text-textSecondary' />
            </IconButton>
          </div>
        ),
        enableSorting: false
      })
    ],
    []
  )

  // Hooks
  /* const columns = useMemo<ColumnDef<ProjectListDataType, any>[]>(
    () => [
      columnHelper.accessor('projectTitle', {
        header: 'Project',
        cell: ({ row }) => (
          <div className='flex items-center gap-4'>
            <CustomAvatar src={row.original.img} size={34} />
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.projectTitle}
              </Typography>
              <Typography variant='body2'>{row.original.projectType}</Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('totalTask', {
        header: 'Total Task',
        cell: ({ row }) => <Typography color='text.primary'>{row.original.totalTask}</Typography>
      }),
      columnHelper.accessor('progressValue', {
        header: 'Progress',
        cell: ({ row }) => (
          <>
            <Typography color='text.primary'>{`${row.original.progressValue}%`}</Typography>
            <LinearProgress
              color={row.original.progressColor}
              value={row.original.progressValue}
              variant='determinate'
              className='is-full'
            />
          </>
        )
      }),
      columnHelper.accessor('hours', {
        header: 'Hours',
        cell: ({ row }) => <Typography>{row.original.hours}</Typography>
      })
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  ) */

  const table = useReactTable({
    data,
    columns,
    manualFiltering: true,
    manualPagination: true,
    rowCount: totalCount,
    filterFns: {
      fuzzy: fuzzyFilter
    },
    state: {
      rowSelection,
      globalFilter,
      pagination
    },

    enableRowSelection: true, //enable row selection for all rows
    // enableRowSelection: row => row.original.age > 18, // or enable row selection conditionally per row
    onPaginationChange: setPagination,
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

  //EXPORT PDF
  const handleExportPDF = async () => {
    if (!tableRef.current) return

    const canvas = await html2canvas(tableRef.current, {
      scale: 2
    })

    const imgData = canvas.toDataURL('image/png')

    const pdf = new jsPDF('p', 'mm', 'a4')

    const pageWidth = 210
    const pageHeight = 297

    const imgWidth = pageWidth
    const imgHeight = (canvas.height * imgWidth) / canvas.width

    let heightLeft = imgHeight
    let position = 0

    pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight)
    heightLeft -= pageHeight

    //TOO LONNG TABLE
    while (heightLeft > 0) {
      position = heightLeft - imgHeight
      pdf.addPage()
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight)
      heightLeft -= pageHeight
    }

    pdf.save('table.pdf')
  }

  return (
    <Card sx={{ boxShadow: 0, width: '100%' }}>
      <div className='flex justify-start gap-2 mt-2'>
        <OpenDialogOnElementClick
          element={Button}
          elementProps={{
            ...buttonProps(dictionary['module_2'].inspections['add-new-inspection'], 'primary', 'contained'),
            className: 'h-full min-w-[140px]'
          }}
          dialog={InspectionForm}
          dialogProps={{ mode: 'add', onSuccess: () => fetchInspections() }}
        />
      </div>
      <CardHeader
        title={dictionary['module_2'].inspections['inspections-list']}
        className='flex flex-wrap gap-4'
        action={
          <div className='flex items-center gap-2'>
            <DebouncedInput
              value={globalFilter ?? ''}
              onChange={value => setGlobalFilter(String(value))}
              placeholder={dictionary['module_2'].inspections['search-inspections']}
              className='min-w-[200px]'
            />

            <div className='flex items-center max-sm:flex-col gap-4 max-sm:is-full is-auto'>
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
      <TablePagination
        rowsPerPageOptions={[5, 7, 10, 25]}
        component='div'
        className='border-t'
        count={totalCount}
        rowsPerPage={pagination.pageSize}
        page={pagination.pageIndex}
        onPageChange={(_, page) => {
          table.setPageIndex(page)
        }}
        onRowsPerPageChange={e => {
          table.setPageSize(Number(e.target.value))
        }}

        // // التخصيص للعربية (اختياري)
        // labelRowsPerPage={dictionary['shared']?.Rows_per_page || 'Rows per page:'}
        // labelDisplayedRows={({ from, to, count }) => `${from}–${to} of ${count !== -1 ? count : `more than ${to}`}`}
      />
    </Card>
  )
}

export default InspectionsListTable
