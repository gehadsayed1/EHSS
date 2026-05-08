'use client'

// React Imports
import { useState, useEffect, useRef } from 'react'
import { useParams, useRouter } from 'next/navigation'

// MUI Imports
import Typography from '@mui/material/Typography'
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import type { ButtonProps, TextFieldProps } from '@mui/material'
import {
  Box,
  Button,
  IconButton,
  Tooltip,
  TextField,
  Divider
} from '@mui/material'

// Type Imports
import type { ThemeColor } from '@core/types'


// Component Imports
import DeleteConfirmDialog from '@/components/dialogs/DeleteConfirmDialog'
import OpenDialogOnElementClick from '@/components/dialogs/OpenDialogOnElementClick'
import { useDictionary } from '@/contexts/DictionaryContext'
import PrintTableModal from '@/components/ssmsComponents/PritableModal'
import type { InspectionDataType, UserType } from '@/services/operations-safety-services/inspections'
import { getInspections, getInspectors, deleteInspection } from '@/services/operations-safety-services/inspections'
import InspectionForm from './InspectionForm'
import InspectionTemplateForm from './InspectionTemplateForm'
import InspectionTableFilters from './InspectionTableFilters'
import InspectionTable from './InspectionTable'
import { useToast } from '../useToast'
import type { InspectionFormEvents } from './types/event-contracts'

// Container Component - Owns all state and logic

// DebouncedInput moved to InspectionTableFilters component

const InspectionsListTable = () => {
  const router = useRouter()

  const params = useParams()
  const { lang } = params
  const langValue = (Array.isArray(lang) ? lang[0] : lang) || 'en'

  const dictionary = useDictionary()
  const tableRef = useRef<HTMLDivElement>(null)

  const { showToast, ToastElement } = useToast()

  const buttonProps = (children: string, color: ThemeColor, variant: ButtonProps['variant']): ButtonProps => ({
    children,
    color,
    variant
  })

  // ===== STATE DOMAINS =====
  
  // 1. DATA STATE
  const [data, setData] = useState<InspectionDataType[]>([])
  const [totalCount, setTotalCount] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // 2. FILTER STATE
  const [globalFilter, setGlobalFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('')
  const [inspectorIdFilter, setInspectorIdFilter] = useState<string>('')
  const [fromDate, setFromDate] = useState<string>('')
  const [toDate, setToDate] = useState<string>('')

  // 3. PAGINATION STATE
  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: 7
  })

  // 4. LOOKUP STATE
  const [inspectors, setInspectors] = useState<UserType[]>([])

  // 5. UI STATE (Dialogs / UX)
  const [showFilters, setShowFilters] = useState(false)
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false)
  const [inspectionToDelete, setInspectionToDelete] = useState<{ id: string; number: string } | null>(null)
  const [deleting, setDeleting] = useState(false)
  
  
  // جلب قائمة المفتشين (افترضت وجود خدمة اسمها getInspectors)
  useEffect(() => {
    const fetchInspectors = async () => {
      try {
        const response = await getInspectors() // Use global service directly

        setInspectors(response.users)
      } catch (err) {
        console.error('Failed to load inspectors', err)
      }
    }

    fetchInspectors()
  }, [])

  // ===== HANDLER BLOCKS =====
  
  // 1. FILTER HANDLERS BLOCK
  const handleGlobalFilterChange = (value: string) => {
    setGlobalFilter(value)
    setPagination(prev => ({ ...prev, pageIndex: 0 }))
  }

  const handleStatusFilterChange = (value: string) => {
    setStatusFilter(value)
    setPagination(prev => ({ ...prev, pageIndex: 0 }))
  }

  const handleInspectorChange = (value: string) => {
    setInspectorIdFilter(value)
    setPagination(prev => ({ ...prev, pageIndex: 0 }))
  }

  const handleFromDateChange = (value: string) => {
    setFromDate(value)
    setPagination(prev => ({ ...prev, pageIndex: 0 }))
  }

  const handleToDateChange = (value: string) => {
    setToDate(value)
    setPagination(prev => ({ ...prev, pageIndex: 0 }))
  }

  const handleClearFilters = () => {
    setGlobalFilter('')
    setStatusFilter('')
    setInspectorIdFilter('')
    setFromDate('')
    setToDate('')
    setPagination(prev => ({ ...prev, pageIndex: 0 }))
  }

  // 2. PAGINATION HANDLERS BLOCK
  const handlePageChange = (pageIndex: number) => {
    setPagination(prev => ({ ...prev, pageIndex }))
  }

  const handlePageSizeChange = (pageSize: number) => {
    setPagination({ pageIndex: 0, pageSize })
  }

  // 3. ACTION HANDLERS BLOCK
  const handleEdit = (inspection: InspectionDataType) => {
    // Edit logic will be handled by parent
  }

  const handleView = (id: string) => {
    router.push(`/${langValue}/operations-safety/inspections/${id}`)
  }

  const handleDelete = (id: string, number: string) => {
    setInspectionToDelete({ id, number })
    setOpenDeleteDialog(true)
  }

  // 4. DELETE CONFIRMATION BLOCK
  const handleDeleteInspection = async () => {
    if (!inspectionToDelete) return
    setDeleting(true)

    try {
      await deleteInspection(inspectionToDelete.id)
      setOpenDeleteDialog(false)
      setInspectionToDelete(null)
      handleDeleteSuccess() // Event emission ONLY
    } catch (error) {
      console.error('Failed to delete inspection', error)
      showToast('فشلت العملية، يرجى التحقق من البيانات أو الاتصال بالخادم', 'error')
    } finally {
      setDeleting(false)
    }
  }

  // 5. SUCCESS HANDLERS BLOCK (Forms emit events ONLY)
  const handleAddSuccess: InspectionFormEvents['onSuccess'] = () => {
    // Event emission ONLY - container decides to refresh
    fetchInspections()
  }

  const handleEditSuccess: InspectionFormEvents['onSuccess'] = () => {
    // Event emission ONLY - container decides to refresh
    fetchInspections()
  }

  // 6. DELETE SUCCESS HANDLER
  const handleDeleteSuccess = () => {
    // Event emission ONLY - container decides to refresh
    fetchInspections()
  }

  // ===== DATA FETCH BLOCK =====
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

  // ===== EFFECTS =====
  // Centralized data fetching - single source of truth
  useEffect(() => {
    fetchInspections()
  }, [globalFilter, pagination.pageIndex, pagination.pageSize, statusFilter, inspectorIdFilter, fromDate, toDate])

  // Column definitions and table logic moved to InspectionTable component

  return (
    <Card sx={{ boxShadow: 0, width: '100%' }}>
      <div className='flex justify-start gap-2 my-2'>
        <OpenDialogOnElementClick
          element={Button}
          elementProps={{
            ...buttonProps(dictionary['module_2'].inspections['add-new-inspection-template'], 'primary', 'contained'),
            className: 'h-full min-w-[140px]',
            startIcon: <span className='ri-file-list-3-line' style={{ fontSize: 16 }} />
          }}
          dialog={InspectionTemplateForm}
          dialogProps={{ onSuccess: handleAddSuccess }}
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
            startIcon: <i className='ri-add-line' />
          }}
          dialog={InspectionForm}
          dialogProps={{ mode: 'add', onSuccess: handleAddSuccess }}
        />
      </div>
      <CardHeader
        title={
          <InspectionTableFilters
            showFilters={showFilters}
            globalFilter={globalFilter}
            statusFilter={statusFilter}
            inspectorIdFilter={inspectorIdFilter}
            fromDate={fromDate}
            toDate={toDate}
            inspectors={inspectors}
            langValue={langValue}
            dictionary={dictionary}
            onToggleFilters={() => setShowFilters(!showFilters)}
            onGlobalFilterChange={handleGlobalFilterChange}
            onStatusFilterChange={handleStatusFilterChange}
            onInspectorFilterChange={handleInspectorChange}
            onFromDateChange={handleFromDateChange}
            onToDateChange={handleToDateChange}
            onClearFilters={handleClearFilters}
          />
        }
        sx={{ pb: showFilters ? 2 : 4, px: 1 }} // تقليل المسافة السفلية إذا كانت الفلاتر مفتوحة
        action={
          <div className='flex items-center gap-2'>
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
      <InspectionTable
        data={data}
        loading={loading}
        error={error}
        pagination={pagination}
        totalCount={totalCount}
        langValue={langValue}
        dictionary={dictionary}
        tableRef={tableRef}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onView={handleView}
        onPageChange={handlePageChange}
        onPageSizeChange={handlePageSizeChange}
      />

      <DeleteConfirmDialog
        open={openDeleteDialog}
        itemName={inspectionToDelete?.number || ''}
        deleting={deleting}
        onClose={() => setOpenDeleteDialog(false)}
        onConfirm={handleDeleteInspection}
      />

      {ToastElement}
    </Card>
  )
}

export default InspectionsListTable
