/* eslint-disable */
'use client'

// React Imports
import { useState, useMemo, useEffect, useRef } from 'react'

import html2canvas from 'html2canvas'
import jsPDF from 'jspdf'

// MUI Imports
import Typography from '@mui/material/Typography'
import LinearProgress from '@mui/material/LinearProgress'
import TextField from '@mui/material/TextField'
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import type { TextFieldProps } from '@mui/material/TextField'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import DialogContentText from '@mui/material/DialogContentText'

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
import {
  Box,
  Button,
  CardContent,
  Chip,
  CircularProgress,
  Collapse,
  Grid,
  IconButton,
  MenuItem,
  Skeleton,
  Stack,
  TablePagination,
  Tooltip
} from '@mui/material'

import type { ThemeColor } from '@core/types'

// Component Imports
import CustomAvatar from '@core/components/mui/Avatar'

// Style Imports
import tableStyles from '@core/styles/table.module.css'
// import InspectionTypeForm from './InspectionTypeForm'
import OpenDialogOnElementClick from '@/components/dialogs/OpenDialogOnElementClick'
import { useDictionary } from '@/contexts/DictionaryContext'
import PrintTableModal from '@/components/ssmsComponents/PritableModal'
import type { WorkPermitsTemplate } from '@/services/operations-safety-services/workPermits'
import { deleteWorkPermitsTemplate, getWorkPermitsTemplates } from '@/services/operations-safety-services/workPermits'
import { CalendarRange, Clock, Filter, FilterX, Plus, SquarePen, Trash2 } from 'lucide-react'
import { useToast } from '../../useToast'
import { useParams } from 'next/navigation'
// import WorkPermitsTypesForm from './WorkPermitsTypesForm'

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

// Column Definitions
//const columnHelper = createColumnHelper<ProjectListDataType>()

const WorkPermitsTemplatesListTable = () => {
  const params = useParams()
  const { lang } = params
  const langValue = Array.isArray(lang) ? lang[0] : lang
  const isAr = langValue === 'ar'
  const dictionary = useDictionary()
  const tableRef = useRef<HTMLDivElement>(null)

  const { showToast, ToastElement } = useToast()

  const buttonProps = (children: string, color: ThemeColor, variant: ButtonProps['variant']): ButtonProps => ({
    children,
    color,
    variant
  })

  // States
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [openDeleteDialog, setOpenDeleteDialog] = useState(false)
  const [idToDelete, setIdToDelete] = useState<string | null>(null)
  const [isDeleting, setIsDeleting] = useState(false) // حالة تحميل أثناء الحذف

  const [rowSelection, setRowSelection] = useState({})
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [data, setData] = useState<WorkPermitsTemplate[]>([])
  const [globalFilter, setGlobalFilter] = useState('')
  const columnHelper = createColumnHelper<WorkPermitsTemplate>()

  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: 7
  })

  const [totalCount, setTotalCount] = useState(0)
  const [statusFilter, setStatusFilter] = useState<string>('')

  const [showFilters, setShowFilters] = useState(false)

  const fetchWorkPermitsTemplates = async () => {
    setLoading(true)
    setError(null)

    try {
      const response = await getWorkPermitsTemplates({
        Page: pagination.pageIndex + 1,
        PageSize: pagination.pageSize,
        SearchTerm: globalFilter,
        isActive: statusFilter === 'نشط' ? true : statusFilter === 'غير نشط' ? false : undefined
      })
      setData(response.items)
      setTotalCount(response.totalCount || 0)
    } catch (error) {
      console.error('Failed to fetch work permits types', error)
      setError(isAr ? 'حدث خطأ أثناء جلب البيانات' : 'Data Fetching Error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchWorkPermitsTemplates()
  }, [globalFilter, pagination.pageIndex, pagination.pageSize, statusFilter])

  const confirmDelete = (id: string) => {
    setIdToDelete(id)
    setOpenDeleteDialog(true)
  }

  const handleDeleteInspectionType = async () => {
    if (!idToDelete) return

    setIsDeleting(true)

    try {
      await deleteWorkPermitsTemplate(idToDelete)
      fetchWorkPermitsTemplates()
      setOpenDeleteDialog(false)
      setIdToDelete(null)
      showToast(`${isAr ? 'تمت عملية حذف النوع بنجاح' : 'The type was deleted successfully'}`, 'success')
    } catch (error) {
      console.error('Failed to fetch inspection types', error)
      showToast(
        `${isAr ? 'فشلت العملية، يرجى التحقق من البيانات أو الاتصال بالخادم' : 'The operation failed, please check the data or connect to the server'}`,
        'error'
      )
    } finally {
      setIsDeleting(false)
    }
  }

  const EditButton = ({ onClick }: { onClick?: () => void }) => (
    <IconButton onClick={onClick}>
      <SquarePen size={20} className='text-blue-500 hover:text-blue-700' />
    </IconButton>
  )

  const columns = useMemo<ColumnDef<WorkPermitsTemplate, any>[]>(
    () => [
      columnHelper.accessor('name', {
        header: dictionary['module_2'].workPermits.settings['work-permits-templates-list'],
        cell: ({ row }) => (
          <Typography color='primary.main' variant='body2' sx={{ fontSize: '0.9rem' }}>
            {langValue === 'ar' ? row.original.nameAr : row.original.name}
          </Typography>
        )
      }),
      columnHelper.accessor('permitTypes', {
        header: dictionary['module_2'].workPermits.settings['work-permits-types-templates'],
        cell: ({ row }) => {
          const permitTypes = row.original.permitTypes
          return (
            <Stack direction='row' spacing={1} flexWrap='wrap' gap={1}>
              {permitTypes?.map((permitType: any) => (
                <Chip
                  key={permitType.id}
                  label={langValue === 'ar' ? permitType.nameAr : permitType.name}
                  size='small'
                  variant='outlined'
                  color='default'
                />
              ))}
            </Stack>
          )
        }
      }),
      columnHelper.accessor('isActive', {
        header: dictionary['module_2'].settings['inspection-types']['inspection-type-status'],
        cell: ({ row }) => (
          <Chip
            label={
              row.original.isActive
                ? dictionary['module_2'].settings['inspection-types'].active
                : dictionary['module_2'].settings['inspection-types']['not-active']
            }
            size='small'
            variant='outlined'
            color={row.original.isActive ? 'success' : 'error'}
          />
        )
      }),
      columnHelper.display({
        id: 'action',
        header: `${dictionary['navigation'].actions}`,
        cell: ({ row }) => (
          <div className='flex items-center'>
            {/* <OpenDialogOnElementClick
              element={EditButton}
              elementProps={{}}
              dialog={WorkPermitsTypesForm}
              dialogProps={{
                mode: 'edit',
                initialData: row.original,
                onSuccess: () => fetchWorkPermitsTypes(),
                showToast
              }}
            /> */}

            <IconButton onClick={() => confirmDelete(row.original.id)}>
              <Trash2 size={22} className='text-red-500' />
            </IconButton>
          </div>
        ),
        enableSorting: false
      })
    ],
    []
  )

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
      {/* <div className='flex justify-start gap-2 my-2'>
        <OpenDialogOnElementClick
          element={Button}
          elementProps={{
            ...buttonProps(
              dictionary['module_2'].workPermits.settings['add-work-permits-type'],
              'primary',
              'contained'
            ),
            className: 'h-full min-w-[140px]',
            startIcon: <Plus size={20} />
          }}
          dialog={WorkPermitsTypesForm}
          dialogProps={{ mode: 'add', onSuccess: () => fetchWorkPermitsTypes(), showToast }}
        />
      </div> */}
      <CardHeader
        title={
          <div className='flex items-center gap-2'>
            <Tooltip title={langValue === 'ar' ? 'خيارات الفلترة' : 'Filtering Options'}>
              <Button
                variant={showFilters ? 'contained' : 'outlined'}
                color={statusFilter ? 'primary' : 'secondary'}
                onClick={() => setShowFilters(!showFilters)}
                startIcon={<Filter size={18} />}
                size='medium'
              >
                {dictionary['risk'].table.filters}
              </Button>
            </Tooltip>

            <Grid size={{ xs: 12, md: 2 }} className='flex gap-2 justify-end'>
              {statusFilter && (
                <Button
                  variant='text'
                  color='error'
                  onClick={() => {
                    setStatusFilter('')
                  }}
                  startIcon={<FilterX size={18} />}
                >
                  {isAr ? 'مسح' : 'Clear'}
                </Button>
              )}
            </Grid>
          </div>
        }
        sx={{ pb: showFilters ? 2 : 4, px: 1 }}
        action={
          <div className='flex items-center gap-2'>
            <DebouncedInput
              value={globalFilter ?? ''}
              onChange={value => setGlobalFilter(String(value))}
              placeholder={dictionary['module_2'].workPermits.settings['search-placeholder-templates']}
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
      <Collapse in={showFilters}>
        <CardContent
          sx={{
            bgcolor: 'var(--mui-palette-background-default)',
            mb: 4
          }}
        >
          <Grid container spacing={4} alignItems='flex-end' pt={4}>
            {/* فلتر الحالة */}
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <TextField
                select
                fullWidth
                label={dictionary['module_2'].inspections['inspection-status']}
                value={statusFilter}
                onChange={e => {
                  setStatusFilter(e.target.value)
                  setPagination(prev => ({ ...prev, pageIndex: 0 }))
                }}
                size='small'
              >
                <MenuItem value=''>{dictionary['shared'].All || 'الكل'}</MenuItem>
                <MenuItem value='نشط'>{isAr ? 'نشط' : 'Active'}</MenuItem>
                <MenuItem value='غير نشط'>{isAr ? 'غير نشط' : 'Not Active'}</MenuItem>
              </TextField>
            </Grid>
          </Grid>
        </CardContent>
      </Collapse>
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
          {loading ? (
            [...Array(pagination.pageSize)].map((_, index) => (
              <tr key={`skeleton-${index}`}>
                {columns.map((_, colIndex) => (
                  <td key={`col-${colIndex}`}>
                    <Skeleton variant='text' animation='wave' height={24} width={colIndex === 0 ? '80%' : '60%'} />
                  </td>
                ))}
              </tr>
            ))
          ) : error ? (
            <tbody>
              <tr>
                <td colSpan={table.getVisibleFlatColumns().length} className='text-center py-4'>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 2 }}>
                    <i className='ri-error-warning-line text-xl text-[var(--mui-palette-error-main)]' />
                    <Typography
                      variant='body2'
                      sx={{
                        color: 'error.main',
                        fontWeight: 500
                      }}
                    >
                      {error}
                    </Typography>
                  </Box>
                </td>
              </tr>
            </tbody>
          ) : table.getFilteredRowModel().rows.length === 0 ? (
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
      />

      <Dialog
        open={openDeleteDialog}
        onClose={() => !isDeleting && setOpenDeleteDialog(false)}
        aria-labelledby='delete-dialog-title'
      >
        <DialogTitle id='delete-dialog-title'>{dictionary['module_2'].critical[44]}</DialogTitle>
        <DialogContent>
          <DialogContentText>{dictionary['module_2'].critical[45]} </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ pb: 3, px: 3, mt: 1 }}>
          <Button onClick={() => setOpenDeleteDialog(false)} disabled={isDeleting} variant='outlined' color='secondary'>
            {dictionary['module_2'].critical[46]}{' '}
          </Button>
          <Button
            onClick={handleDeleteInspectionType}
            disabled={isDeleting}
            variant='contained'
            color='error'
            autoFocus
            startIcon={isDeleting ? <CircularProgress size={20} color='inherit' /> : <Trash2 size={18} />}
          >
            {isDeleting ? dictionary['module_2'].critical[48] : dictionary['module_2'].critical[47]}
          </Button>
        </DialogActions>
      </Dialog>

      {ToastElement}
    </Card>
  )
}

export default WorkPermitsTemplatesListTable
