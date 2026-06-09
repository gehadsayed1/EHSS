'use client'

import { useState, useEffect, useCallback } from 'react'

import {
  Typography,
  Box,
  Chip,
  CircularProgress,
  TablePagination,
  IconButton,
  Card,
  CardContent,
  Tooltip,
  TextField,
  InputAdornment,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
  Autocomplete,
  Table,
  TableContainer,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Paper,
  Divider
} from '@mui/material'

import { useSession } from 'next-auth/react'
import { toast } from 'react-hot-toast'
import { useForm, Controller } from 'react-hook-form'
import { valibotResolver } from '@hookform/resolvers/valibot'
import * as v from 'valibot'

import { useDictionary } from '@/contexts/DictionaryContext'
import {
  getUserCorrectiveActions,
  updateCorrectiveAction,
  deleteCorrectiveAction,
  completeCorrectiveAction,
  approveCorrectiveAction,
  createCorrectiveAction
} from '@/services/incident/correctiveActions'
import { getInvestigations } from '@/services/incident/investigations'
import { getDepartments } from '@/services/departmentService'
import type { CorrectiveAction } from '@/types/incidents'
import { useAppPermission } from '@/hooks/usePermissions'
import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'
import UserPicker from '@/components/ssmsComponents/UserPicker'
import ActionAttachmentsModal from '../details/components/ActionAttachmentsModal'
import SignaturePadField from '@/components/ssmsComponents/SignaturePadField'
import { ARABIC_REGEX, ENGLISH_REGEX } from '@/utils/validation'

const PRIORITIES = [
  { id: 0, nameEn: 'High', nameAr: 'عالية', color: '#f44336' },
  { id: 1, nameEn: 'Medium', nameAr: 'متوسطة', color: '#ff9800' },
  { id: 2, nameEn: 'Low', nameAr: 'منخفضة', color: '#4caf50' },
  { id: 3, nameEn: 'Critical', nameAr: 'حرجة', color: '#9c27b0' }
]

const CAPA_STATUSES = [
  { id: 0, nameEn: 'New', nameAr: 'جديد' },
  { id: 1, nameEn: 'Assigned', nameAr: 'مسند' },
  { id: 2, nameEn: 'In Progress', nameAr: 'قيد التنفيذ' },
  { id: 3, nameEn: 'Waiting Approval', nameAr: 'انتظار الموافقة' },
  { id: 4, nameEn: 'Approved', nameAr: 'تمت الموافقة' },
  { id: 5, nameEn: 'Rejected', nameAr: 'مرفوض' },
  { id: 6, nameEn: 'Closed', nameAr: 'مغلق' }
]

const getPriorityColor = (priority: string | number) =>
  PRIORITIES.find(p => p.id === Number(priority))?.color || 'default'

const getPriorityLocalName = (priorityId: string | number, locale: string) => {
  const p = PRIORITIES.find(p => p.id === Number(priorityId))

  return p ? (locale === 'ar' ? p.nameAr : p.nameEn) : String(priorityId)
}

const getStatusColor = (status: number) => {
  const map: Record<number, string> = {
    0: 'success', // New
    1: 'success', // Assigned / New
    2: 'info', // In Progress
    3: 'primary', // Completed / Waiting Approval
    4: 'success', // Approved / Done
    5: 'error', // Rejected / Closed
    6: 'default'
  }

  return (map[status] || 'default') as any
}

const INPUT_HEIGHT = 40

const makeFieldSx = (active: boolean) => ({
  '& .MuiOutlinedInput-root': {
    height: INPUT_HEIGHT,
    overflow: 'hidden',
    borderRadius: '10px',
    transition: 'box-shadow 0.2s, border-color 0.2s',
    bgcolor: active ? 'primary.lighter' : 'transparent',
    '& fieldset': { borderColor: active ? 'primary.light' : 'divider', borderWidth: active ? '2px' : '1.5px' },
    '&:hover fieldset': { borderColor: 'primary.light' },
    '&.Mui-focused fieldset': { borderColor: 'primary.main', borderWidth: '2px' },
    '&.Mui-focused': { boxShadow: '0 0 0 3px rgba(var(--mui-palette-primary-mainChannel) / 0.10)' }
  },
  '& .MuiOutlinedInput-input': { fontSize: '0.875rem', py: 0 },
  '& .MuiAutocomplete-endAdornment': { top: '50%', transform: 'translateY(-50%)' }
})

const ACTION_TYPES = [
  { id: 1, nameEn: 'Elimination', nameAr: '1. الإزالة (الحلول التصحيحية للخطر)' },
  { id: 2, nameEn: 'Substitution', nameAr: '2. الاستبدال' },
  { id: 3, nameEn: 'Engineering Solution', nameAr: '3. الحل الهندسي' },
  { id: 4, nameEn: 'Administrative Solution', nameAr: '4. الحل الإداري' },
  { id: 5, nameEn: 'PPE', nameAr: '5. حلول أدوات الوقاية الشخصية (PPE)' }
]

const DepartmentPicker = ({
  label,
  value,
  onChange,
  locale
}: {
  label: string
  value: string
  onChange: (val: string) => void
  locale?: string
}) => {
  const [open, setOpen] = useState(false)
  const [options, setOptions] = useState<any[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!open) return
    let active = true

    ;(async () => {
      setLoading(true)

      try {
        const depts = await getDepartments()

        if (active) setOptions(depts)
      } finally {
        setLoading(false)
      }
    })()

    return () => {
      active = false
    }
  }, [open])

  const selected = options.find(o => o.id === value) || null

  return (
    <Autocomplete
      fullWidth
      open={open}
      onOpen={() => setOpen(true)}
      onClose={() => setOpen(false)}
      options={options}
      loading={loading}
      value={selected}
      getOptionLabel={opt => (locale === 'ar' ? opt.nameAr || opt.name : opt.name) || ''}
      isOptionEqualToValue={(opt, val) => opt.id === val?.id}
      onChange={(_, newVal) => onChange(newVal?.id || '')}
      renderInput={params => (
        <TextField
          {...params}
          label={label}
          variant='filled'
          InputProps={{
            ...params.InputProps,
            endAdornment: (
              <>
                {loading ? <CircularProgress color='inherit' size={20} /> : null}
                {params.InputProps.endAdornment}
              </>
            )
          }}
        />
      )}
    />
  )
}

const CorrectiveActionsListView = ({ locale }: { locale: string }) => {
  const dictionary = useDictionary()
  const shared = (dictionary['shared'] as any) || {}
  const { data: session } = useSession()
  const { hasPermission } = useAppPermission()

  const [items, setItems] = useState<CorrectiveAction[]>([])
  const [totalCount, setTotalCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(10)
  const [searchTerm, setSearchTerm] = useState('')
  const [searchValue, setSearchValue] = useState('') // For the input value
  const [statusFilter, setStatusFilter] = useState<number | 'all'>('all')

  // CRUD State
  const [openDialog, setOpenDialog] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [actionMenuAction, setActionMenuAction] = useState<CorrectiveAction | null>(null)
  const [selectedAction, setSelectedAction] = useState<CorrectiveAction | null>(null)
  const [openDeleteModal, setOpenDeleteModal] = useState(false)
  const [openCompleteModal, setOpenCompleteModal] = useState(false)
  const [openApproveModal, setOpenApproveModal] = useState(false)
  const [openRejectModal, setOpenRejectModal] = useState(false)
  const [openAttachmentsModal, setOpenAttachmentsModal] = useState(false)
  const [signature, setSignature] = useState('')
  const [approveSignature, setApproveSignature] = useState('')
  const [rejectReason, setRejectReason] = useState('')

  const isArabic = locale === 'ar'

  const correctiveActionSchema = v.object({
    description: v.pipe(
      v.string(),
      v.nonEmpty(shared.ActionDescriptionEnRequired || 'Action description (English) is required'),
      v.regex(ENGLISH_REGEX, shared.EnglishOnly || 'Must be in English characters only')
    ),
    descriptionAr: v.pipe(
      v.string(),
      v.nonEmpty(shared.ActionDescriptionArRequired || 'Action description (Arabic) is required'),
      v.regex(ARABIC_REGEX, shared.ArabicOnly || 'Must be in Arabic characters only')
    ),
    actionType: v.pipe(
      v.any(),
      v.check(val => val !== '' && val !== undefined, shared.ActionTypeRequired || 'Action type is required')
    ),
    priority: v.pipe(
      v.any(),
      v.check(val => val !== '' && val !== undefined, shared.PriorityRequired || 'Priority is required')
    ),
    assignmentType: v.union([v.literal('User'), v.literal('Department')]),
    assignedToUserName: v.nullish(v.string(), ''),
    assignedToUserId: v.nullish(v.string(), ''),
    assignedToDepartmentId: v.nullish(v.string(), ''),
    dueDate: v.pipe(
      v.any(),
      v.check(val => !!val, shared.DueDateRequired || 'Due date is required')
    ),
    investigationTaskId: v.optional(v.string(), '')
  })

  type FormValues = v.InferInput<typeof correctiveActionSchema>

  const {
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors }
  } = useForm<FormValues>({
    resolver: valibotResolver(correctiveActionSchema),
    defaultValues: {
      description: '',
      descriptionAr: '',
      actionType: '' as any,
      priority: '' as any,
      assignmentType: 'User',
      assignedToUserName: '',
      assignedToUserId: '',
      assignedToDepartmentId: '',
      dueDate: null,
      investigationTaskId: ''
    }
  })

  // Debug errors
  useEffect(() => {
    if (Object.keys(errors).length > 0) {
      console.log('Form Errors:', errors)
    }
  }, [errors])

  const assignmentType = watch('assignmentType')

  const fetchActions = useCallback(async () => {
    if (!session?.user?.id && !session?.user?.departmentId) return

    setLoading(true)

    try {
      const response = await getUserCorrectiveActions({
        userId: session.user.id || undefined,
        departmentId: (session.user as any).departmentId || undefined,
        page: page + 1,
        pageSize,
        sortOrder: 'asc',
        searchTerm: searchTerm || undefined,
        status: statusFilter === 'all' ? undefined : statusFilter
      })

      setItems(response.items)
      setTotalCount(response.totalCount)
    } catch (error) {
      console.error('Failed to fetch corrective actions:', error)
      toast.error(shared.Error || 'Failed to load corrective actions')
    } finally {
      setLoading(false)
    }
  }, [session?.user?.id, session?.user?.departmentId, page, pageSize, searchTerm, statusFilter, shared.Error])

  // Debounce search input: sync searchValue → searchTerm after 500ms of inactivity
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchValue !== searchTerm) {
        setSearchTerm(searchValue)
        setPage(0)
      }
    }, 500)

    return () => clearTimeout(timer)
  }, [searchValue, searchTerm])

  const [investigations, setInvestigations] = useState<any[]>([])
  const [loadingInvestigations, setLoadingInvestigations] = useState(false)

  const handleOpen = (action?: CorrectiveAction) => {
    if (action) {

      setSelectedAction(action)

      reset({

        description: action.description,
        descriptionAr: action.descriptionAr,
        actionType: action.actionType,
        priority: action.priority,
        assignmentType: action.assignedToUserId ? 'User' : 'Department',
        assignedToUserId: action.assignedToUserId || undefined,
        assignedToUserName: action.assignedToUserName || undefined,
        assignedToDepartmentId: action.assignedToDepartmentId || undefined,
        dueDate: action.dueDate ? new Date(action.dueDate) : null,
        investigationTaskId: action.investigationTaskId || ''

      })
    } else {
      setSelectedAction(null)
      reset({
        description: '',
        descriptionAr: '',
        actionType: '',
        priority: '',
        assignmentType: 'User',
        dueDate: new Date(),
        investigationTaskId: ''
      })
    }

    setOpenDialog(true)
  }

  const fetchInvestigations = async (search: string = '') => {
    setLoadingInvestigations(true)

    try {
      const res = await getInvestigations({ page: 1, pageSize: 20 }) // You might want to pass search if the API supports it

      setInvestigations(res.items || [])
    } catch (error) {
      console.error('Error fetching investigations:', error)
    } finally {
      setLoadingInvestigations(false)
    }
  }

  useEffect(() => {
    if (openDialog && !selectedAction) {
      fetchInvestigations()
    }
  }, [openDialog, selectedAction])

  const handleClose = () => {
    if (submitting) return
    setOpenDialog(false)
    setSelectedAction(null)
    reset()
  }

  const onSubmit = async (data: FormValues) => {
    console.log('Submitting CAPA Data:', data)

    if (data.assignmentType === 'User' && !data.assignedToUserName) {
      toast.error(shared.AssignedToRequired || 'Please select an assignee')

      return
    }

    if (data.assignmentType === 'Department' && !data.assignedToDepartmentId) {
      toast.error(shared.DepartmentRequired || 'Please select a department')

      return
    }

    if (!selectedAction && !data.investigationTaskId) {
      toast.error(shared.SelectInvestigation || 'Please select an investigation')

      return
    }

    setSubmitting(true)

    try {
      const payload: any = {
        description: data.description,
        descriptionAr: data.descriptionAr,
        actionType: Number(data.actionType),
        priority: Number(data.priority),
        assignedToUserId: data.assignmentType === 'User' ? data.assignedToUserId || null : null,
        assignedToDepartmentId: data.assignmentType === 'Department' ? data.assignedToDepartmentId || null : null,
        dueDate: data.dueDate ? (data.dueDate as Date).toISOString() : new Date().toISOString(),
        investigationTaskId: data.investigationTaskId
      }

      if (selectedAction) {
        payload.id = selectedAction.id
        payload.actionNumber = selectedAction.actionNumber
        await updateCorrectiveAction(selectedAction.id, payload)
        toast.success(shared.UpdatedSuccessfully || 'Action updated successfully')
      } else {
        await createCorrectiveAction(payload)
        toast.success(shared.AddedSuccessfully || 'Action added successfully')
      }

      fetchActions()
      handleClose()
    } catch (error: any) {
      toast.error(error?.response?.data?.message || shared.Error || 'Failed to process corrective action')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async () => {
    if (!actionMenuAction) return
    setSubmitting(true)

    try {
      await deleteCorrectiveAction(actionMenuAction.id)
      toast.success(shared.DeletedSuccessfully || 'Deleted successfully')
      setOpenDeleteModal(false)
      setActionMenuAction(null)
      fetchActions()
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Failed to delete')
    } finally {
      setSubmitting(false)
    }
  }

  const handleComplete = async () => {
    if (!actionMenuAction || !signature) {
      toast.error(shared.SignatureRequiredCFM || 'Please provide signature')

      return
    }

    setSubmitting(true)

    try {
      await completeCorrectiveAction(actionMenuAction.id, {
        completionSignature: signature,
        id: actionMenuAction.id,
        actionNumber: actionMenuAction.actionNumber
      })
      toast.success(shared.UpdatedSuccessfully || 'Action Completed')
      setOpenCompleteModal(false)
      setActionMenuAction(null)
      setSignature('')
      fetchActions()
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Failed to complete')
    } finally {
      setSubmitting(false)
    }
  }

  const handleApprove = async () => {
    if (!actionMenuAction || !approveSignature) {
      toast.error(shared.SignatureRequiredCFM || 'Please provide signature')

return
    }

    setSubmitting(true)

    try {
      await approveCorrectiveAction(actionMenuAction.id, {
        id: actionMenuAction.id,
        actionNumber: actionMenuAction.actionNumber || '',
        approveSignature: approveSignature // Assuming API might need it later or for documentation
      } as any)
      toast.success(shared.UpdatedSuccessfully || 'Action Approved')
      setOpenApproveModal(false)
      setActionMenuAction(null)
      setApproveSignature('')
      fetchActions()
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Failed to approve')
    } finally {
      setSubmitting(false)
    }
  }

  useEffect(() => {
    fetchActions()
  }, [fetchActions])

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchTerm(searchValue)
      setPage(0)
    }, 500)

    return () => clearTimeout(timer)
  }, [searchValue])

  const hasFilters = !!searchTerm || statusFilter !== 'all'

  if (loading && items.length === 0 && !searchTerm) {
    return (
      <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', overflow: 'hidden', borderRadius: '14px' }}>
        <CardContent sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', py: 12, gap: 1.5 }}>
          <CircularProgress size={36} />
          <Typography variant='body2' color='text.secondary'>{shared.Loading || 'Loading...'}</Typography>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', overflow: 'hidden', borderRadius: '14px' }}>
      {/* ===== Page Header ===== */}
      <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2, px: 2.5, pt: 2.5, pb: 2 }}>
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, mb: 0.5 }}>
            <Box sx={{ width: 36, height: 36, borderRadius: '10px', bgcolor: 'primary.lighter', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <i className='ri-checkbox-circle-line' style={{ fontSize: 18, color: 'var(--mui-palette-primary-main)' }} />
            </Box>
            <Typography variant='h5' fontWeight={700}>
              {shared.CorrectiveActions || 'Corrective Actions (CAPA)'}
            </Typography>
          </Box>
          <Typography variant='body2' color='text.secondary' sx={{ ml: 6.25 }}>
            {shared.TotalCases || 'Total cases'}: {totalCount}
          </Typography>
        </Box>
      </Box>

      {/* ===== Filter Bar ===== */}
      <Box sx={{ borderTop: '1px solid', borderBottom: '1px solid', borderColor: 'divider', bgcolor: 'action.hover', px: 2.5, py: 1.5 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
          {/* Search */}
          <Box sx={{ minWidth: 220, flex: { xs: '1 1 100%', sm: '0 1 auto' } }}>
            <TextField
              fullWidth
              size='small'
              placeholder={shared.Search || 'Search...'}
              value={searchValue}
              onChange={e => setSearchValue(e.target.value)}
              sx={makeFieldSx(!!searchValue)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position='start'>
                    <i className='ri-search-line' style={{ fontSize: 15, opacity: 0.45 }} />
                  </InputAdornment>
                ),
                endAdornment: searchValue ? (
                  <InputAdornment position='end'>
                    <IconButton size='small' onClick={() => setSearchValue('')} edge='end' sx={{ p: 0.25 }}>
                      <i className='ri-close-line' style={{ fontSize: 14 }} />
                    </IconButton>
                  </InputAdornment>
                ) : undefined
              }}
            />
          </Box>

          {/* Status filter */}
          <Box sx={{ minWidth: 160 }}>
            <FormControl fullWidth size='small' sx={makeFieldSx(statusFilter !== 'all')}>
              <Select
                value={statusFilter}
                displayEmpty
                onChange={e => { setStatusFilter(e.target.value as any); setPage(0) }}
                sx={{ height: INPUT_HEIGHT, borderRadius: '10px', '& .MuiOutlinedInput-notchedOutline': { border: '1.5px solid', borderColor: statusFilter !== 'all' ? 'primary.light' : 'divider' } }}
              >
                <MenuItem value='all'>{shared.All || 'All Statuses'}</MenuItem>
                {CAPA_STATUSES.map(status => (
                  <MenuItem key={status.id} value={status.id}>{locale === 'ar' ? status.nameAr : status.nameEn}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>

          {/* Result count + refresh */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, ml: 'auto' }}>
            {!loading && (
              <Typography variant='caption' color='text.disabled' sx={{ whiteSpace: 'nowrap' }}>
                {totalCount} {shared.Results || 'results'}
              </Typography>
            )}
            <Tooltip title={shared.Refresh || 'Refresh'}>
              <IconButton onClick={() => fetchActions()} size='small' sx={{ color: 'text.secondary', borderRadius: '8px', width: 28, height: 28, '&:hover': { bgcolor: 'action.selected', color: 'primary.main' } }}>
                <i className='ri-refresh-line' style={{ fontSize: 15 }} />
              </IconButton>
            </Tooltip>
          </Box>
        </Box>
      </Box>

      {/* ===== Table or Empty State ===== */}
      {items.length === 0 ? (
        <CardContent sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', py: 12, gap: 1.5 }}>
          <Box sx={{ width: 64, height: 64, borderRadius: '50%', bgcolor: 'action.hover', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', mb: 1 }}>
            <i className='ri-checkbox-circle-line' style={{ fontSize: 32, opacity: 0.4, color: 'var(--mui-palette-primary-main)' }} />
          </Box>
          <Typography variant='h6' fontWeight={600} color='text.secondary'>
            {hasFilters ? (shared.NoResultsFound || 'No results found') : (shared.NoCorrectiveActions || 'No corrective actions')}
          </Typography>
          <Typography variant='body2' color='text.disabled' sx={{ maxWidth: 360, textAlign: 'center' }}>
            {hasFilters
              ? (shared.TryAdjustingFilters || 'Try adjusting your search or filter criteria.')
              : (shared.NoCorrectiveActionsHint || 'No corrective actions found for the current filters.')}
          </Typography>
        </CardContent>
      ) : (
        <>
          <TableContainer component={Paper} elevation={0} sx={{
            overflowX: 'auto',
            '&::-webkit-scrollbar': { height: 6 },
            '&::-webkit-scrollbar-track': { bgcolor: 'transparent' },
            '&::-webkit-scrollbar-thumb': { bgcolor: 'divider', borderRadius: 3 },
            '&:hover::-webkit-scrollbar-thumb': { bgcolor: 'text.disabled' },
            scrollbarWidth: 'thin',
            scrollbarColor: 'var(--mui-palette-divider) transparent'
          }}>
            <Table sx={{ minWidth: 1100 }}>
              <TableHead>
                <TableRow sx={{ bgcolor: 'customColors.tableHeaderBg' }}>
                  <TableCell sx={{ fontWeight: 700, fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: 0.7, color: 'text.secondary', py: 1.5, px: 2, whiteSpace: 'nowrap', position: 'sticky', left: 0, zIndex: 2, bgcolor: 'customColors.tableHeaderBg' }}>{shared.ActionNumber || 'Action #'}</TableCell>
                  <TableCell sx={{ fontWeight: 700, fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: 0.7, color: 'text.secondary', py: 1.5, px: 2, whiteSpace: 'nowrap' }}>{shared.Title || 'Description'}</TableCell>
                  <TableCell sx={{ fontWeight: 700, fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: 0.7, color: 'text.secondary', py: 1.5, px: 2, whiteSpace: 'nowrap' }}>{shared.ActionType || 'Type'}</TableCell>
                  <TableCell sx={{ fontWeight: 700, fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: 0.7, color: 'text.secondary', py: 1.5, px: 2, whiteSpace: 'nowrap' }}>{shared.AssignedTo || 'Assigned To'}</TableCell>
                  <TableCell sx={{ fontWeight: 700, fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: 0.7, color: 'text.secondary', py: 1.5, px: 2, whiteSpace: 'nowrap' }}>{shared.DueDate || 'Due Date'}</TableCell>
                  <TableCell sx={{ fontWeight: 700, fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: 0.7, color: 'text.secondary', py: 1.5, px: 2, whiteSpace: 'nowrap' }}>{shared.Priority === 'PRIORITY' ? locale === 'ar' ? 'الأولوية' : 'Priority' : shared.Priority || 'Priority'}</TableCell>
                  <TableCell sx={{ fontWeight: 700, fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: 0.7, color: 'text.secondary', py: 1.5, px: 2, whiteSpace: 'nowrap' }}>{shared.Status || 'Status'}</TableCell>
                  <TableCell sx={{ fontWeight: 700, fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: 0.7, color: 'text.secondary', py: 1.5, px: 2, whiteSpace: 'nowrap', width: 120, textAlign: 'center', position: 'sticky', right: 0, zIndex: 2, bgcolor: 'customColors.tableHeaderBg' }} align='center'>{shared.Actions || 'Actions'}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {items.map((action: CorrectiveAction) => (
                  <TableRow key={action.id} hover sx={{ '&:last-child td': { border: 0 }, transition: 'background-color 0.15s' }}>
                    <TableCell sx={{ py: 2, px: 2, verticalAlign: 'top', position: 'sticky', left: 0, zIndex: 1, bgcolor: 'background.paper' }}>
                      <Typography variant='body2' fontWeight={700} color='primary.main' sx={{ fontFamily: 'monospace', whiteSpace: 'nowrap' }}>
                        {action.actionNumber}
                      </Typography>
                    </TableCell>
                    <TableCell sx={{ py: 2, px: 2, verticalAlign: 'top' }}>
                      <Typography variant='body2' sx={{ whiteSpace: 'normal', wordBreak: 'break-word', maxWidth: 260, lineHeight: 1.4 }}>
                        {locale === 'ar' ? action.descriptionAr : action.description}
                      </Typography>
                    </TableCell>
                    <TableCell sx={{ py: 2, px: 2, verticalAlign: 'top', whiteSpace: 'nowrap' }}>
                      <Typography variant='body2' color='text.secondary' sx={{ fontWeight: 500 }}>
                        {action.actionTypeName}
                      </Typography>
                    </TableCell>
                    <TableCell sx={{ py: 2, px: 2, verticalAlign: 'top' }}>
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.25 }}>
                        <Typography variant='body2' fontWeight={600} sx={{ lineHeight: 1.3 }}>
                          {action.assignmentType === 'User' ? action.assignedToUserName : action.assignedToDepartmentName || '-'}
                        </Typography>
                        <Typography variant='caption' color='text.disabled' sx={{ fontSize: '0.7rem' }}>
                          {action.assignmentType}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell sx={{ py: 2, px: 2, verticalAlign: 'top', whiteSpace: 'nowrap' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <i className='ri-calendar-line' style={{ fontSize: 12, opacity: 0.5 }} />
                        <Typography variant='body2'>
                          {new Date(action.dueDate).toLocaleDateString(locale === 'ar' ? 'ar-SA' : 'en-US')}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell sx={{ py: 2, px: 2, verticalAlign: 'top' }}>
                      <Chip
                        label={getPriorityLocalName(action.priority, locale as string)}
                        size='small'
                        variant='tonal'
                        sx={{
                          fontWeight: 600,
                          borderRadius: '6px',
                          bgcolor: `${getPriorityColor(action.priority)}22`,
                          color: getPriorityColor(action.priority),
                          border: `1px solid ${getPriorityColor(action.priority)}44`
                        }}
                      />
                    </TableCell>
                    <TableCell sx={{ py: 2, px: 2, verticalAlign: 'top' }}>
                      <Chip
                        label={action.statusName}
                        size='small'
                        color={getStatusColor(action.status)}
                        variant='tonal'
                        sx={{ fontWeight: 600, borderRadius: '6px' }}
                      />
                    </TableCell>
                    <TableCell sx={{ py: 2, px: 2, verticalAlign: 'top', position: 'sticky', right: 0, zIndex: 1, bgcolor: 'background.paper' }} align='center' onClick={e => e.stopPropagation()}>
                      <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'center', alignItems: 'center' }}>
                        {[0, 1].includes(action.status) &&
                          (session?.user?.id === action.assignedToUserId ||
                            (session?.user as any)?.departmentId === action.assignedToDepartmentId ||
                            hasPermission('CorrectiveActions.Edit')) && (
                            <Tooltip title={shared.StartTask || 'Start Task'} arrow>
                              <IconButton size='small' onClick={async () => {
                                try {
                                  await updateCorrectiveAction(action.id, { ...action, status: 2 } as any)
                                  toast.success(shared.TaskStarted || 'Task started')
                                  fetchActions()
                                } catch { toast.error('Failed to start task') }
                              }} sx={{ color: 'info.main' }}>
                                <i className='ri-play-line' style={{ fontSize: 16 }} />
                              </IconButton>
                            </Tooltip>
                          )}

                        {[0, 1, 2, 5].includes(action.status) &&
                          (session?.user?.id === action.assignedToUserId ||
                            (session?.user as any)?.departmentId === action.assignedToDepartmentId ||
                            hasPermission('CorrectiveActions.Edit')) && (
                            <Tooltip title={shared.CompleteTask || 'Complete Task'} arrow>
                              <IconButton size='small' onClick={() => { setOpenCompleteModal(true); setActionMenuAction(action) }} sx={{ color: 'success.main' }}>
                                <i className='ri-check-double-line' style={{ fontSize: 16 }} />
                              </IconButton>
                            </Tooltip>
                          )}

                        {action.status === 3 && hasPermission('CorrectiveActions.Edit') && (
                          <>
                            <Tooltip title={shared.Approve || 'Approve'} arrow>
                              <IconButton size='small' onClick={() => { setOpenApproveModal(true); setActionMenuAction(action) }} sx={{ color: 'primary.main' }}>
                                <i className='ri-thumb-up-line' style={{ fontSize: 16 }} />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title={shared.Reject || 'Reject'} arrow>
                              <IconButton size='small' onClick={() => { setOpenRejectModal(true); setActionMenuAction(action) }} sx={{ color: 'error.main' }}>
                                <i className='ri-thumb-down-line' style={{ fontSize: 16 }} />
                              </IconButton>
                            </Tooltip>
                          </>
                        )}

                        <Tooltip title={shared.Attachments || 'Attachments'} arrow>
                          <IconButton size='small' onClick={() => { setActionMenuAction(action); setOpenAttachmentsModal(true) }} sx={{ color: 'text.secondary' }}>
                            <i className='ri-attachment-line' style={{ fontSize: 16 }} />
                          </IconButton>
                        </Tooltip>

                        {[0, 1, 2, 5].includes(action.status) && hasPermission('CorrectiveActions.Delete') && (
                          <Tooltip title={shared.Delete || 'Delete'} arrow>
                            <IconButton size='small' onClick={() => { setOpenDeleteModal(true); setActionMenuAction(action) }} sx={{ color: 'error.main' }}>
                              <i className='ri-delete-bin-line' style={{ fontSize: 16 }} />
                            </IconButton>
                          </Tooltip>
                        )}
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
          <Divider />
          <TablePagination
            component='div'
            count={totalCount}
            page={page}
            onPageChange={(_, newPage) => setPage(newPage)}
            rowsPerPage={pageSize}
            onRowsPerPageChange={e => {
              setPageSize(parseInt(e.target.value, 10))
              setPage(0)
            }}
            rowsPerPageOptions={[5, 10, 25, 50]}
            labelRowsPerPage={shared.RowsPerPage || 'Rows per page:'}
            labelDisplayedRows={({ from, to, count }) => `${from}-${to} ${shared.Of || 'of'} ${count}`}
            sx={{ borderTop: 0 }}
          />
        </>
      )}

      {/* Edit Action Dialog */}
      <Dialog open={openDialog} onClose={handleClose} fullWidth maxWidth='md' scroll='paper'>
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 2, pb: 2 }}>
          <Box
            sx={{
              width: 36,
              height: 36,
              borderRadius: '8px',
              bgcolor: 'primary.lighter',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'primary.main'
            }}
          >
            <i className='ri-pencil-line' style={{ fontSize: 20 }} />
          </Box>
          <Box>
            <Typography variant='h6' fontWeight={700}>
              {selectedAction
                ? `${shared.EditAction || 'Edit Action'}: ${selectedAction.actionNumber}`
                : shared.AddAction || 'Add New Action'}
            </Typography>
            <Typography variant='caption' color='text.disabled'>
              {(shared.FillActionDetails || 'Fill in the details of the required action')}
            </Typography>
          </Box>
        </DialogTitle>

        <DialogContent dividers sx={{ pt: 4 }}>
          <form id='capa-form' onSubmit={handleSubmit(onSubmit)} noValidate>
            <Grid container spacing={5}>


              {/* Action Number (Read Only - Only for Edit) */}
              {selectedAction && (
                <Grid size={{ xs: 12 }}>
                  <TextField
                    fullWidth
                    variant='filled'
                    label={shared.ActionNumber || 'Action Number'}
                    value={selectedAction?.actionNumber || ''}
                    disabled
                  />
                </Grid>
              )}

              {/* Description EN */}
              <Grid size={{ xs: 12, md: 6 }}>
                <Controller
                  name='description'
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      required
                      multiline
                      rows={3}
                      variant='filled'
                      label={shared.ActionDescriptionEn || 'Action Description (EN)'}
                      error={!!errors.description}
                      helperText={errors.description?.message as any}
                    />
                  )}
                />
              </Grid>

              {/* Description AR */}
              <Grid size={{ xs: 12, md: 6 }}>
                <Controller
                  name='descriptionAr'
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      multiline
                      rows={3}
                      variant='filled'
                      label={shared.ActionDescriptionAr || 'Action Description (AR)'}
                      inputProps={{ dir: 'rtl' }}
                      error={!!errors.descriptionAr}
                      helperText={errors.descriptionAr?.message as any}
                    />
                  )}
                />
              </Grid>

              {/* Action Type */}
              <Grid size={{ xs: 12, md: 6 }}>
                <Controller
                  name='actionType'
                  control={control}
                  render={({ field }) => (
                    <FormControl fullWidth variant='filled' required error={!!errors.actionType}>
                      <InputLabel>{shared.ActionType || 'Action Type'}</InputLabel>
                      <Select {...field} value={field.value ?? ''}>
                        {ACTION_TYPES.map(t => (
                          <MenuItem key={t.id} value={t.id}>
                            {locale === 'ar' ? t.nameAr : t.nameEn}
                          </MenuItem>
                        ))}
                      </Select>
                      {errors.actionType && (
                        <Typography variant='caption' color='error' sx={{ mx: 4, mt: 1 }}>
                          {errors.actionType.message as any}
                        </Typography>
                      )}
                    </FormControl>
                  )}
                />
              </Grid>

              {/* Priority */}
              <Grid size={{ xs: 12, md: 6 }}>
                <Controller
                  name='priority'
                  control={control}
                  render={({ field }) => (
                    <FormControl fullWidth variant='filled' required error={!!errors.priority}>
                      <InputLabel>{shared.Priority || 'Priority'}</InputLabel>
                      <Select {...field} value={field.value ?? ''}>
                        {PRIORITIES.map(p => (
                          <MenuItem key={p.id} value={p.id}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                              <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: p.color }} />
                              {locale === 'ar' ? p.nameAr : p.nameEn}
                            </Box>
                          </MenuItem>
                        ))}
                      </Select>
                      {errors.priority && (
                        <Typography variant='caption' color='error' sx={{ mx: 4, mt: 1 }}>
                          {errors.priority.message as any}
                        </Typography>
                      )}
                    </FormControl>
                  )}
                />
              </Grid>

              {/* Due Date */}
              <Grid size={{ xs: 12 }}>
                <Controller
                  name='dueDate'
                  control={control}
                  render={({ field }) => (
                    <AppReactDatepicker
                      selected={field.value}
                      onChange={date => field.onChange(date)}
                      placeholderText={shared.PickDate || 'Pick a date'}
                      customInput={
                        <TextField
                          fullWidth
                          variant='filled'
                          label={shared.DueDate || 'Due Date'}
                          required
                          error={!!errors.dueDate}
                          helperText={errors.dueDate?.message as any}
                          InputProps={{
                            startAdornment: (
                              <InputAdornment position='start'>
                                <i className='ri-calendar-line' />
                              </InputAdornment>
                            )
                          }}
                        />
                      }
                    />
                  )}
                />
              </Grid>

              {/* Assignment Section */}
              <Grid size={{ xs: 12 }}>
                <Box sx={{ p: 4, bgcolor: 'action.hover', borderRadius: '8px' }}>
                  <Typography variant='subtitle2' fontWeight={700} sx={{ mb: 3 }}>
                    {shared.AssignTo || 'Assign To'}
                  </Typography>

                  <Grid container spacing={4}>
                    <Grid size={{ xs: 12, md: 4 }}>
                      <Controller
                        name='assignmentType'
                        control={control}
                        render={({ field }) => (
                          <FormControl fullWidth variant='filled'>
                            <InputLabel>{shared.AssignmentType || 'Assignment Type'}</InputLabel>
                            <Select {...field}>
                              <MenuItem value='User'>{shared.SpecificUser || 'Specific User'}</MenuItem>
                              <MenuItem value='Department'>{shared.Department || 'Department'}</MenuItem>
                            </Select>
                          </FormControl>
                        )}
                      />
                    </Grid>

                    <Grid size={{ xs: 12, md: 8 }}>
                      {assignmentType === 'User' ? (
                        <UserPicker
                          label={shared.AssignedTo || 'Assigned To'}
                          value={watch('assignedToUserName') || ''}
                          onChange={(name, _, id) => {
                            setValue('assignedToUserId', id || '')
                            setValue('assignedToUserName', name || '')
                          }}
                          locale={locale}
                        />
                      ) : (
                        <DepartmentPicker
                          label={shared.Department || 'Department'}
                          value={watch('assignedToDepartmentId') || ''}
                          onChange={id => setValue('assignedToDepartmentId', id)}
                          locale={locale}
                        />
                      )}
                    </Grid>
                  </Grid>
                </Box>
              </Grid>
            </Grid>
          </form>
        </DialogContent>

        <DialogActions sx={{ p: 4 }}>
          <Button onClick={handleClose} color='secondary' disabled={submitting}>
            {shared.Cancel || 'Cancel'}
          </Button>
          <Button
            variant='contained'
            onClick={handleSubmit(onSubmit)}
            disabled={submitting}
            startIcon={submitting ? <CircularProgress size={20} color='inherit' /> : <i className='ri-save-3-line' />}
          >
            {shared.Save || 'Save Action'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation */}
      <Dialog open={openDeleteModal} onClose={() => !submitting && setOpenDeleteModal(false)}>
        <DialogTitle>{shared.ConfirmDelete || 'Confirm Delete'}</DialogTitle>
        <DialogContent>
          <Typography>
            {locale === 'ar'
              ? `هل أنت متأكد من حذف الإجراء رقم ${actionMenuAction?.actionNumber}؟`
              : `Are you sure you want to delete action ${actionMenuAction?.actionNumber}?`}
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDeleteModal(false)} disabled={submitting}>
            {shared.Cancel || 'Cancel'}
          </Button>
          <Button onClick={handleDelete} color='error' variant='contained' disabled={submitting}>
            {submitting ? <CircularProgress size={20} color='inherit' /> : shared.Delete || 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Complete Modal */}
      <Dialog open={openCompleteModal} onClose={() => !submitting && setOpenCompleteModal(false)} maxWidth='sm' fullWidth>
        <DialogTitle>{shared.CompleteActionEvidence || 'Complete Action & Upload Evidence'}</DialogTitle>
        <DialogContent>
          <Box sx={{ mb: 4, p: 3, bgcolor: 'info.lighter', borderRadius: '8px', border: '1px dashed', borderColor: 'info.main' }}>
            <Typography variant='body2' color='info.main' fontWeight={600}>
              {locale === 'ar'
                ? 'تنبيه: يرجى التأكد من رفع كافة الأدلة (صور، مستندات) قبل التوقيع.'
                : 'Note: Please ensure all evidence (photos, documents) are uploaded before signing.'}
            </Typography>
            <Button
              size='small'
              startIcon={<i className='ri-attachment-line' />}
              onClick={() => setOpenAttachmentsModal(true)}
              sx={{ mt: 2 }}
            >
              {shared.UploadAttachmentsNow || 'Upload Attachments Now'}
            </Button>
          </Box>
          <Typography sx={{ mb: 4 }}>
            {locale === 'ar'
              ? 'يرجى التوقيع أدناه لإرسال الإجراء للمراجعة'
              : 'Please sign below to submit the action for review'}
          </Typography>
          <SignaturePadField value={signature} onChange={setSignature} label={shared.Signature || 'Signature'} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenCompleteModal(false)} disabled={submitting}>
            {shared.Cancel || 'Cancel'}
          </Button>
          <Button onClick={handleComplete} color='success' variant='contained' disabled={submitting || !signature}>
            {submitting ? <CircularProgress size={20} color='inherit' /> : shared.Complete || 'Complete'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Approve Modal */}
      <Dialog open={openApproveModal} onClose={() => !submitting && setOpenApproveModal(false)} maxWidth='sm' fullWidth>
        <DialogTitle>{shared.Approve || 'Approve Action'}</DialogTitle>
        <DialogContent dividers>
          <Typography sx={{ mb: 4 }}>
            {locale === 'ar'
              ? 'يرجى التوقيع أدناه للموافقة النهائية على تنفيذ هذا الإجراء.'
              : 'Please sign below for final approval of this action execution.'}
          </Typography>
          <SignaturePadField
            value={approveSignature}
            onChange={setApproveSignature}
            label={shared.ManagerSignature || 'Manager Signature'}
          />
        </DialogContent>
        <DialogActions sx={{ px: 6, pb: 6 }}>
          <Button variant='outlined' color='secondary' onClick={() => setOpenApproveModal(false)}>
            {shared.Cancel || 'Cancel'}
          </Button>
          <Button variant='contained' onClick={handleApprove} disabled={submitting || !approveSignature}>
            {shared.Approve || 'Approve'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Reject Modal */}
      <Dialog open={openRejectModal} onClose={() => !submitting && setOpenRejectModal(false)} maxWidth='sm' fullWidth>
        <DialogTitle>{shared.RejectAction || 'Reject Action'}</DialogTitle>
        <DialogContent dividers>
          <Typography sx={{ mb: 4 }}>
            {locale === 'ar'
              ? 'يرجى ذكر سبب الرفض لإعادة الإجراء للمنفذ لتصحيحه.'
              : 'Please state the reason for rejection to return the action to the assignee for correction.'}
          </Typography>
          <TextField
            fullWidth
            multiline
            rows={3}
            variant='filled'
            label={shared.RejectionReason || 'Rejection Reason'}
            value={rejectReason}
            onChange={e => setRejectReason(e.target.value)}
          />
        </DialogContent>
        <DialogActions sx={{ px: 6, pb: 6 }}>
          <Button variant='outlined' color='secondary' onClick={() => setOpenRejectModal(false)}>
            {shared.Cancel || 'Cancel'}
          </Button>
          <Button
            variant='contained'
            color='error'
            disabled={submitting || !rejectReason}
            onClick={async () => {
              if (!actionMenuAction) return
              setSubmitting(true)

              try {
                await updateCorrectiveAction(actionMenuAction.id, {
                  ...actionMenuAction,
                  status: 5,
                  rejectionReason: rejectReason
                } as any)
                toast.success(shared.ActionRejected || 'Action rejected and returned')
                setOpenRejectModal(false)
                setRejectReason('')
                setActionMenuAction(null)
                fetchActions()
              } catch (error) {
                toast.error('Failed to reject action')
              } finally {
                setSubmitting(false)
              }
            }}
          >
            {shared.ConfirmReject || 'Confirm Reject'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Attachments Modal */}
      {actionMenuAction && (
        <ActionAttachmentsModal
          open={openAttachmentsModal}
          onClose={() => setOpenAttachmentsModal(false)}
          actionId={actionMenuAction.id}
          actionNumber={actionMenuAction.actionNumber}
          locale={locale}
        />
      )}
    </Card>
  )
}

export default CorrectiveActionsListView
