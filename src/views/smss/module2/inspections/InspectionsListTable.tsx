'use client'

// React Imports
import { useState, useMemo, useEffect, useRef } from 'react'

import { useParams, useRouter } from 'next/navigation'

import Link from 'next/link'

import html2canvas from 'html2canvas'
import jsPDF from 'jspdf'

// MUI Imports
import Typography from '@mui/material/Typography'
import TextField from '@mui/material/TextField'
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import type { TextFieldProps } from '@mui/material/TextField'
import Skeleton from '@mui/material/Skeleton'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import DialogContentText from '@mui/material/DialogContentText'

// ...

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
  Divider,
  Grid,
  IconButton,
  MenuItem,
  TablePagination,
  Tooltip
} from '@mui/material'

import {
  Building2,
  Clock,
  Download,
  Eye,
  Filter,
  FilterX,
  Form,
  Hash,
  MapPin,
  Plus,
  SquarePen,
  Timer,
  Trash2,
  User
} from 'lucide-react'

import type { ThemeColor } from '@core/types'

// Component Imports
import CustomAvatar from '@core/components/mui/Avatar'

// Style Imports
import tableStyles from '@core/styles/table.module.css'
import SafetyPolicyFormTabs from './InspectionForm'
import OpenDialogOnElementClick from '@/components/dialogs/OpenDialogOnElementClick'
import { useDictionary } from '@/contexts/DictionaryContext'
import PrintTableModal from '@/components/ssmsComponents/PritableModal'
import type { InspectionDataType, UserType } from '@/services/operationsSafetyServices'
import { deleteInspection, getInspections, getInspectors } from '@/services/operationsSafetyServices'
import InspectionForm from './InspectionForm'
import InspectionTemplateForm from './InspectionTemplateForm'
import InspectionPerform from './InspectionPerform'
import { useErrorToast } from '../useErrorToast'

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
  const router = useRouter()

  const params = useParams()
  const { lang } = params
  const langValue = Array.isArray(lang) ? lang[0] : lang

  const dictionary = useDictionary()
  const tableRef = useRef<HTMLDivElement>(null)

  const { showError, ErrorToast } = useErrorToast()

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
  const [data, setData] = useState<InspectionDataType[]>([])
  const [globalFilter, setGlobalFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('')
  const [inspectorIdFilter, setInspectorIdFilter] = useState<string>('')
  const [fromDate, setFromDate] = useState<string>('')
  const [toDate, setToDate] = useState<string>('')
  const [inspectors, setInspectors] = useState<UserType[]>([])
  const [showFilters, setShowFilters] = useState(false)

  const columnHelper = createColumnHelper<InspectionDataType>()

  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: 7
  })

  const [totalCount, setTotalCount] = useState(0)

  // جلب قائمة المفتشين (افترضت وجود خدمة اسمها getInspectors)
  useEffect(() => {
    const fetchInspectors = async () => {
      try {
        const response = await getInspectors() // استبدله بالـ API الفعلي لديك

        setInspectors(response.users)
      } catch (err) {
        console.error('Failed to load inspectors', err)
      }
    }

    fetchInspectors()
  }, [])

  const formatToDateTime = (dateStr: string, isEndOfDay: boolean = false) => {
    if (!dateStr) return undefined

    // نقوم بتقسيم النص القادم من الـ input (YYYY-MM-DD)
    const [year, month, day] = dateStr.split('-').map(Number)

    if (isEndOfDay) {
      // إنشاء التاريخ بصيغة UTC مباشرة لنهاية اليوم
      return new Date(Date.UTC(year, month - 1, day, 23, 59, 59, 999)).toISOString()
    } else {
      // إنشاء التاريخ بصيغة UTC مباشرة لبداية اليوم
      return new Date(Date.UTC(year, month - 1, day, 0, 0, 0, 0)).toISOString()
    }
  }

  const fetchInspections = async () => {
    setLoading(true)
    setError(null)

    try {
      const response = await getInspections({
        Page: pagination.pageIndex + 1,
        PageSize: pagination.pageSize,
        SearchTerm: globalFilter,
        status: statusFilter,
        inspectorId: inspectorIdFilter,
        from: formatToDateTime(fromDate),
        to: formatToDateTime(toDate, true)
      })

      setData(response.items)
      setTotalCount(response.totalCount || 0)
    } catch (error) {
      console.error('Failed to fetch inspections', error)
      setError('حدث خطأ أثناء جلب البيانات')
    } finally {
      setLoading(false)
    }
  }

  console.log(pagination)

  // أضف الفلاتر الجديدة لمصفوفة التبعيات
  useEffect(() => {
    fetchInspections()
  }, [globalFilter, pagination.pageIndex, pagination.pageSize, statusFilter, inspectorIdFilter, fromDate, toDate])

  const confirmDelete = (id: string) => {
    setIdToDelete(id)
    setOpenDeleteDialog(true)
  }

  const handleDeleteInspection = async () => {
    if (!idToDelete) return

    setIsDeleting(true)

    try {
      await deleteInspection(idToDelete)
      fetchInspections()
      setOpenDeleteDialog(false)
    } catch (error) {
      console.error('Failed to delete inspection', error)
      showError('فشلت العملية، يرجى التحقق من البيانات أو الاتصال بالخادم')
    } finally {
      setIsDeleting(false)
      setIdToDelete(null)
    }
  }

  const EditButton = ({ onClick }: { onClick?: () => void }) => (
    <IconButton onClick={onClick}>
      <SquarePen size={20} className='text-blue-500 hover:text-blue-700' />
    </IconButton>
  )

  const columns = useMemo<ColumnDef<InspectionDataType, any>[]>(
    () => [
      columnHelper.accessor('inspectionNumber', {
        header: dictionary['module_2'].inspections['inspections-list'],
        cell: ({ row }) => {
          return (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              {/* <Hash size={15} className='text-primary' strokeWidth={3} /> */}
              <Typography className='font-medium' color='primary.main' sx={{ fontSize: '0.85rem' }}>
                {row.original.inspectionNumber}
              </Typography>
            </Box>
          )
        }
      }),
      columnHelper.accessor('templateName', {
        header: dictionary['module_2'].inspections['template-name'],
        cell: ({ row }) => (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Form size={18} className='text-slate-400' strokeWidth={2} />
            <Typography color='text.primary' variant='body2'>
              {row.original.templateName}
            </Typography>
          </Box>
        )
      }),
      columnHelper.accessor('locationAr', {
        header: dictionary['module_2'].inspections['inspection-location'],
        cell: ({ row }) => (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <MapPin
              size={18}
              className='text-slate-400' // استخدمنا نفس لون أيقونة المفتش للتناسق
              strokeWidth={2.5}
            />
            <Typography color='text.primary' variant='body2'>
              {langValue === 'ar' ? row.original.locationAr : row.original.location}
            </Typography>
          </Box>
        )
      }),
      columnHelper.accessor('departmentName', {
        header: dictionary['module_2'].inspections['inspection-department'],
        cell: ({ row }) => (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Building2 size={18} className='text-slate-400' strokeWidth={2.5} />
            <Typography color='text.primary' variant='body2'>
              {row.original.departmentName}
            </Typography>
          </Box>
        )
      }),
      columnHelper.accessor('inspectorName', {
        header: dictionary['module_2'].inspections['inspection-inspector'],
        cell: ({ row }) => (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <User size={18} className='text-slate-400' strokeWidth={2.5} />
            <Typography color='text.primary' variant='body2' sx={{ fontWeight: 500 }}>
              {row.original.inspectorName}
            </Typography>
          </Box>
        )
      }),
      columnHelper.accessor('scheduledDate', {
        header: dictionary['module_2'].inspections['scheduled-date'],
        cell: ({ row }) => {
          const date = new Date(row.original.scheduledDate)
          const dateObj = new Date(date)
          const currentLocale = langValue === 'ar' ? 'ar-EG' : 'en-US'

          return (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
              {/* 2. كتابة الـ JSX مرة واحدة فقط واستخدام المتغيرات الديناميكية */}
              <Typography variant='body2' sx={{ fontWeight: '600', color: 'text.primary' }}>
                {dateObj.toLocaleDateString(currentLocale, {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric'
                })}
              </Typography>

              <Typography
                variant='caption'
                sx={{
                  color: 'text.secondary',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 0.25
                }}
              >
                <Clock size={14} strokeWidth={2.5} />
                {dateObj.toLocaleTimeString(currentLocale, {
                  hour: '2-digit',
                  minute: '2-digit',
                  hour12: true
                })}
              </Typography>
            </Box>
          )
        }
      }),
      columnHelper.accessor('statusNameAr', {
        header: dictionary['module_2'].inspections['inspection-status'],
        cell: ({ row }) => (
          <Chip
            label={`${row.original.statusColor} ${langValue === 'ar' ? row.original.statusNameAr : row.original.statusName}`}
            size='medium'
            variant='tonal'
            sx={{
              height: 28,
              '& .MuiChip-label': {
                px: 3
              }
            }}
          />
        )
      }),
      columnHelper.display({
        id: 'action',
        header: `${dictionary['navigation'].actions}`,
        cell: ({ row }) => (
          <div className='flex items-center'>
            <Link href={`/${langValue}/operations-safety/inspections/${row.original.id}`} passHref>
              <IconButton component='a'>
                <Eye size={24} />
              </IconButton>
            </Link>

            <OpenDialogOnElementClick
              element={EditButton}
              elementProps={{}}
              dialog={InspectionForm}
              dialogProps={{ mode: 'edit', initialData: row.original, onSuccess: () => fetchInspections() }}
            />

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

  // //EXPORT PDF
  // const handleExportPDF = async () => {
  //   if (!tableRef.current) return

  //   const canvas = await html2canvas(tableRef.current, {
  //     scale: 2
  //   })

  //   const imgData = canvas.toDataURL('image/png')

  //   const pdf = new jsPDF('p', 'mm', 'a4')

  //   const pageWidth = 210
  //   const pageHeight = 297

  //   const imgWidth = pageWidth
  //   const imgHeight = (canvas.height * imgWidth) / canvas.width

  //   let heightLeft = imgHeight
  //   let position = 0

  //   pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight)
  //   heightLeft -= pageHeight

  //   //TOO LONNG TABLE
  //   while (heightLeft > 0) {
  //     position = heightLeft - imgHeight
  //     pdf.addPage()
  //     pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight)
  //     heightLeft -= pageHeight
  //   }

  //   pdf.save('table.pdf')
  // }

  return (
    <Card sx={{ boxShadow: 0, width: '100%' }}>
      <div className='flex justify-start gap-2 my-2'>
        <OpenDialogOnElementClick
          element={Button}
          elementProps={{
            ...buttonProps(dictionary['module_2'].inspections['add-new-inspection-template'], 'primary', 'contained'),
            className: 'h-full min-w-[140px]',
            startIcon: <Form size={16} />
          }}
          dialog={InspectionTemplateForm}
          dialogProps={{}}
        />
        <Divider
          orientation='vertical'
          flexItem
          className='border-slate-600'
          sx={{
            height: 28,
            my: 'auto'
          }}
        />
        <OpenDialogOnElementClick
          element={Button}
          elementProps={{
            ...buttonProps(dictionary['module_2'].inspections['add-new-inspection'], 'primary', 'contained'),
            className: 'h-full min-w-[140px]',
            startIcon: <Plus size={20} />
          }}
          dialog={InspectionForm}
          dialogProps={{ mode: 'add', onSuccess: () => fetchInspections() }}
        />
      </div>
      <CardHeader
        title={
          <div className='flex items-center gap-2'>
            <Tooltip title={langValue === 'ar' ? 'خيارات الفلترة' : 'Filtering Options'}>
              <Button
                variant={showFilters ? 'contained' : 'outlined'}
                color={statusFilter || inspectorIdFilter || fromDate || toDate ? 'primary' : 'secondary'}
                onClick={() => setShowFilters(!showFilters)}
                startIcon={<Filter size={18} />}
                size='medium'
              >
                {dictionary['risk'].table.filters}
              </Button>
            </Tooltip>

            <Grid size={{ xs: 12, md: 2 }} className='flex gap-2 justify-end'>
              {(statusFilter || inspectorIdFilter || fromDate || toDate) && (
                <Button
                  variant='text'
                  color='error'
                  onClick={() => {
                    setStatusFilter('')
                    setInspectorIdFilter('')
                    setFromDate('')
                    setToDate('')
                  }}
                  startIcon={<FilterX size={18} />}
                >
                  مسح
                </Button>
              )}
            </Grid>
          </div>
        }
        sx={{ pb: showFilters ? 2 : 4, px: 1 }} // تقليل المسافة السفلية إذا كانت الفلاتر مفتوحة
        action={
          <div className='flex items-center gap-2'>
            {/* البحث السريع */}
            <DebouncedInput
              value={globalFilter ?? ''}
              onChange={value => setGlobalFilter(String(value))}
              placeholder={dictionary['module_2'].inspections['search-inspections']}
              sx={{ width: { xs: 150, sm: 250 } }}
            />

            {/* زر التصدير */}
            <OpenDialogOnElementClick
              element={Button}
              elementProps={{
                ...buttonProps(dictionary['shared'].Export, 'secondary', 'outlined'),
                startIcon: <i className='ri-upload-2-line text-xl' />,

                className: 'h-full min-w-[100px]'

                // className: 'max-sm:hidden' // إخفاء النص في الشاشات الصغيرة جداً
              }}
              dialog={PrintTableModal}
              dialogProps={{ tableRef: tableRef }}
            />
          </div>
        }
      />

      {/* 2. شريط الفلاتر القابل للطي (Collapsible Filter Bar) */}
      <Collapse in={showFilters}>
        <CardContent
          sx={{
            // borderTop: '1px solid var(--mui-palette-divider)',
            bgcolor: 'var(--mui-palette-background-default)', // خلفية مميزة قليلاً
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
                onChange={e => setStatusFilter(e.target.value)}
                size='small'
              >
                <MenuItem value=''>{dictionary['shared'].All || 'الكل'}</MenuItem>
                <MenuItem value='Open'>مفتوح</MenuItem>
                <MenuItem value='Closed'>مغلق</MenuItem>
                <MenuItem value='Pending'>بانتظار التصحيحات</MenuItem>
                <MenuItem value='InProgress'>قيد التنفيذ</MenuItem>
              </TextField>
            </Grid>

            {/* فلتر المفتش */}
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <TextField
                select
                fullWidth
                label={dictionary['module_2'].inspections['inspection-inspector']}
                value={inspectorIdFilter}
                onChange={e => setInspectorIdFilter(e.target.value)}
                size='small'
              >
                <MenuItem value=''>كل المفتشين</MenuItem>
                {inspectors.map(ins => (
                  <MenuItem key={ins.id} value={ins.id}>
                    {ins.fullNameAr}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            {/* من تاريخ */}
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <TextField
                fullWidth
                label={dictionary['module_2'].critical[42]}
                type='date'
                size='small'
                value={fromDate}
                onChange={e => setFromDate(e.target.value)}
                slotProps={{
                  inputLabel: {
                    shrink: true
                  }
                }}
              />
            </Grid>

            {/* إلى تاريخ */}
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <TextField
                fullWidth
                label={dictionary['module_2'].critical[43]}
                type='date'
                size='small'
                value={toDate}
                onChange={e => setToDate(e.target.value)}
                slotProps={{
                  inputLabel: {
                    shrink: true
                  }
                }}
              />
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
                <td colSpan={table.getVisibleFlatColumns().length} className='text-center py-4'>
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
                    <tr
                      key={row.id}
                      className={classnames('cursor-pointer transition-colors duration-200', 'hover:bg-white/[0.08]', {
                        'bg-[var(--mui-palette-action-selected)]': row.getIsSelected()
                      })}
                      onClick={() => {
                        router.push(`/${langValue}/operations-safety/inspections/${row.original.id}`)
                      }}
                    >
                      {row.getVisibleCells().map(cell => (
                        <td
                          key={cell.id}
                          onClick={e => {
                            if (cell.column.id === 'action') {
                              e.stopPropagation()
                            }
                          }}
                        >
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </td>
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
            onClick={handleDeleteInspection}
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

      {ErrorToast}
    </Card>
  )
}

export default InspectionsListTable
