'use client'

import { useState, useEffect } from 'react'

import {
  Typography,
  Box,
  Chip,
  CircularProgress,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  ToggleButton,
  ToggleButtonGroup,
  Autocomplete,
  TablePagination,
  IconButton,
  Menu,
  ListItemIcon,
  Tooltip
} from '@mui/material'
import Grid from '@mui/material/Grid'

import { toast } from 'react-hot-toast'
import { useForm, Controller } from 'react-hook-form'
import { valibotResolver } from '@hookform/resolvers/valibot'
import * as v from 'valibot'

import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'
import { useDictionary } from '@/contexts/DictionaryContext'
import { useCorrectiveActions } from '@/hooks/useCorrectiveActions'
import {
  createCorrectiveAction,
  updateCorrectiveAction,
  deleteCorrectiveAction,
  completeCorrectiveAction,
  approveCorrectiveAction,
  generateCorrectiveActionNumber
} from '@/services/incident/correctiveActions'
import UserPicker from '@/components/ssmsComponents/UserPicker'
import { getDepartments } from '@/services/departmentService'
import type { CorrectiveAction } from '@/types/incidents'
import ActionAttachmentsModal from './ActionAttachmentsModal'
import { ARABIC_REGEX, ENGLISH_REGEX } from '@/utils/validation'
import { useAppPermission } from '@/hooks/usePermissions'
import SignaturePadField from '@/components/ssmsComponents/SignaturePadField'

type Props = {
  incidentId: string
  investigationTaskId: string
  locale: string
  onExport?: () => void
  exporting?: boolean
}

type FormValues = v.InferInput<typeof correctiveActionSchemaBase>

// We'll define a base type but create the actual schema inside the component for localization
const correctiveActionSchemaBase = v.object({
  actionNumber: v.string(),
  description: v.string(),
  descriptionAr: v.string(),
  actionType: v.number(),
  priority: v.number(),
  assignmentType: v.union([v.literal('User'), v.literal('Department')]),
  assignedToUserName: v.optional(v.string(), ''),
  assignedToUserId: v.optional(v.string(), ''),
  assignedToDepartmentId: v.optional(v.string(), ''),
  dueDate: v.any()
})

const ACTION_TYPES = [
  { id: 1, nameEn: 'Elimination', nameAr: '1. الإزالة (الحلول التصحيحية للخطر)' },
  { id: 2, nameEn: 'Substitution', nameAr: '2. الاستبدال' },
  { id: 3, nameEn: 'Engineering Solution', nameAr: '3. الحل الهندسي' },
  { id: 4, nameEn: 'Administrative Solution', nameAr: '4. الحل الإداري' },
  { id: 5, nameEn: 'PPE', nameAr: '5. حلول أدوات الوقاية الشخصية (PPE)' }
]

const PRIORITIES = [
  { id: 0, nameEn: 'High', nameAr: 'عالية', color: '#f44336' },
  { id: 1, nameEn: 'Medium', nameAr: 'متوسطة', color: '#ff9800' },
  { id: 2, nameEn: 'Low', nameAr: 'منخفضة', color: '#4caf50' },
  { id: 3, nameEn: 'Critical', nameAr: 'حرجة', color: '#9c27b0' }
]

const getPriorityColor = (priority: string | number) =>
  PRIORITIES.find(p => p.id === Number(priority))?.color || 'default'

const getPriorityLocalName = (priorityId: string | number, locale: string, shared: any = {}) => {
  const id = Number(priorityId)

  if (id === 0) return shared.SeverityHigh || (locale === 'ar' ? 'عالية' : 'High')
  if (id === 1) return shared.SeverityMedium || (locale === 'ar' ? 'متوسطة' : 'Medium')
  if (id === 2) return shared.SeverityLow || (locale === 'ar' ? 'منخفضة' : 'Low')
  if (id === 3) return shared.SeverityCritical || (locale === 'ar' ? 'حرجة' : 'Critical')

  const p = PRIORITIES.find(p => p.id === id)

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

const CorrectiveActionsSection = ({ incidentId, investigationTaskId, locale, onExport, exporting = false }: Props) => {
  const dictionary = useDictionary()
  const shared = (dictionary['shared'] as any) || {}
  const isArabic = locale === 'ar'
  const { hasPermission } = useAppPermission()

  const correctiveActionSchema = v.object({
    actionNumber: v.string(),
    description: v.pipe(
      v.string(),
      v.nonEmpty(isArabic ? 'وصف الإجراء (EN) مطلوب' : 'Action description (English) is required'),
      v.regex(ENGLISH_REGEX, isArabic ? 'يجب الإكمال بالإنجليزية فقط' : 'Must be in English characters only')
    ),
    descriptionAr: v.pipe(
      v.string(),
      v.nonEmpty(isArabic ? 'وصف الإجراء مطلوب' : 'Action description (Arabic) is required'),
      v.regex(ARABIC_REGEX, isArabic ? 'يجب الإدخال بالعربية فقط' : 'Must be in Arabic characters only')
    ),
    actionType: v.pipe(
      v.any(),
      v.check(val => val !== '' && val !== undefined, isArabic ? 'نوع الإجراء مطلوب' : 'Action type is required')
    ),
    priority: v.pipe(
      v.any(),
      v.check(val => val !== '' && val !== undefined, isArabic ? 'الأولوية مطلوبة' : 'Priority is required')
    ),
    assignmentType: v.union([v.literal('User'), v.literal('Department')]),
    assignedToUserName: v.optional(v.string(), ''),
    assignedToUserId: v.optional(v.string(), ''),
    assignedToDepartmentId: v.optional(v.string(), ''),
    dueDate: v.pipe(
      v.any(),
      v.check(val => !!val, isArabic ? 'تاريخ الاستحقاق مطلوب' : 'Due date is required')
    )
  })

  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(10)

  const { items, totalCount, loading, refetch } = useCorrectiveActions({
    incidentId,
    investigationTaskId,
    page: page + 1,
    pageSize
  })

  const [openDialog, setOpenDialog] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  // CRUD Modals State
  const [actionMenuAction, setActionMenuAction] = useState<CorrectiveAction | null>(null)
  const [selectedAction, setSelectedAction] = useState<CorrectiveAction | null>(null)
  const [openDeleteModal, setOpenDeleteModal] = useState(false)
  const [openCompleteModal, setOpenCompleteModal] = useState(false)
  const [openApproveModal, setOpenApproveModal] = useState(false)
  const [openAttachmentsModal, setOpenAttachmentsModal] = useState(false)
  const [signature, setSignature] = useState('')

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
      actionNumber: '',
      description: '',
      descriptionAr: '',
      actionType: '' as any,
      priority: '' as any,
      assignmentType: 'User',
      assignedToUserName: '',
      assignedToUserId: '',
      assignedToDepartmentId: '',
      dueDate: null
    }
  })

  const assignmentType = watch('assignmentType')

  const handleOpen = async (action?: CorrectiveAction) => {
    if (action) {
      setSelectedAction(action)

      reset({
        actionNumber: action.actionNumber,
        description: action.description,
        descriptionAr: action.descriptionAr,
        actionType: action.actionType,
        priority: action.priority,
        assignmentType: action.assignedToUserId ? 'User' : 'Department',
        assignedToUserId: action.assignedToUserId || undefined,
        assignedToUserName: action.assignedToUserName || undefined,
        assignedToDepartmentId: action.assignedToDepartmentId || undefined,
        dueDate: action.dueDate ? new Date(action.dueDate) : null
      })
    } else {
      setSelectedAction(null)

      try {
        const numRes = await generateCorrectiveActionNumber()

        reset({
          actionNumber: numRes.number,
          description: '',
          descriptionAr: '',
          actionType: '' as any,
          priority: '' as any,
          assignmentType: 'User',
          assignedToUserId: '',
          assignedToUserName: '',
          assignedToDepartmentId: '',
          dueDate: null
        })
      } catch (err) {
        console.error('Failed to generate action number:', err)
        reset()
      }
    }

    setOpenDialog(true)
  }

  const handleClose = () => {
    if (submitting) return
    setOpenDialog(false)
    setSelectedAction(null)
    reset()
  }

  const onSubmit = async (data: FormValues) => {
    if (data.assignmentType === 'User' && !data.assignedToUserName) {
      toast.error(shared.AssignedToRequired || 'Please select an assignee')

      return
    }

    if (data.assignmentType === 'Department' && !data.assignedToDepartmentId) {
      toast.error(shared.DepartmentRequired || 'Please select a department')

      return
    }

    setSubmitting(true)

    try {
      const payload: any = {
        investigationTaskId,
        description: data.description,
        descriptionAr: data.descriptionAr,
        actionType: Number(data.actionType),
        priority: Number(data.priority),
        assignedToUserId: data.assignmentType === 'User' ? data.assignedToUserId || null : null,
        assignedToDepartmentId: data.assignmentType === 'Department' ? data.assignedToDepartmentId || null : null,
        dueDate: data.dueDate ? (data.dueDate as Date).toISOString() : new Date().toISOString()
      }

      if (selectedAction) {
        await updateCorrectiveAction(selectedAction.id, {
          ...payload,
          id: selectedAction.id,
          actionNumber: selectedAction.actionNumber
        } as any)
        toast.success(shared.UpdatedSuccessfully || 'Action updated successfully')
      } else {
        await createCorrectiveAction(payload)
        toast.success(shared.AddedSuccessfully || 'Action added successfully')
      }

      refetch()
      handleClose()
    } catch (error: any) {
      toast.error(error?.response?.data?.message || shared.Error || 'Failed to create corrective action')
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
      refetch()
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Failed to delete')
    } finally {
      setSubmitting(false)
    }
  }

  const handleComplete = async () => {
    if (!actionMenuAction || !signature) {
      toast.error(locale === 'ar' ? 'الرجاء إدخال التوقيع' : 'Please provide signature')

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
      refetch()
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Failed to complete')
    } finally {
      setSubmitting(false)
    }
  }

  const handleApprove = async () => {
    if (!actionMenuAction) return
    setSubmitting(true)

    try {
      await approveCorrectiveAction(actionMenuAction.id, {
        id: actionMenuAction.id,
        actionNumber: actionMenuAction.actionNumber
      })
      toast.success(shared.UpdatedSuccessfully || 'Action Approved')
      setOpenApproveModal(false)
      setActionMenuAction(null)
      refetch()
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Failed to approve')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <Box sx={{ py: 15, display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: 3 }}>
        <CircularProgress size={30} />
        <Typography color='text.secondary' variant='h6'>
          {shared.Loading || 'Loading...'}
        </Typography>
      </Box>
    )
  }

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, mb: 6 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box
            sx={{
              width: 44,
              height: 44,
              borderRadius: '8px',
              bgcolor: 'primary.lighter',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'primary.main'
            }}
          >
            <i className='ri-checkbox-circle-line' style={{ fontSize: 24 }} />
          </Box>
          <Box>
            <Typography variant='h6' fontWeight={700}>
              {shared.CorrectiveActions || 'Corrective Actions (CAPA)'}
            </Typography>
            <Typography variant='body2' color='text.disabled'>
              {shared.TotalCases || 'Total cases'}: {items.length}
            </Typography>
          </Box>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          {onExport && (
            <Tooltip title={shared.Export || 'Export'}>
              <IconButton
                onClick={onExport}
                disabled={exporting}
                sx={{
                  bgcolor: 'action.selected',
                  color: 'primary.main',
                  '&:hover': { bgcolor: 'action.hover' }
                }}
              >
                {exporting ? <CircularProgress size={20} color='inherit' /> : <i className='ri-file-pdf-line' />}
              </IconButton>
            </Tooltip>
          )}

          {hasPermission('CorrectiveActions.Create') && (
            <Button
              variant='contained'
              startIcon={<i className='ri-add-line' />}
              onClick={() => handleOpen()}
              sx={{ borderRadius: '10px', fontWeight: 700 }}
            >
              {shared.AddAction || (locale === 'ar' ? 'إضافة إجراء' : 'Add Action')}
            </Button>
          )}
        </Box>
      </Box>

      {/* Table */}
      {items.length === 0 ? (
        <Box sx={{ py: 8, textAlign: 'center', border: '1px solid', borderColor: 'divider', borderRadius: '12px' }}>
          <i className='ri-information-line' style={{ fontSize: 36, color: 'var(--mui-palette-text-disabled)' }} />
          <Typography variant='body1' color='text.secondary' sx={{ mt: 2 }}>
            {shared.NoCorrectiveActions || 'No corrective actions recorded for this incident.'}
          </Typography>
          <Button
            variant='outlined'
            size='small'
            startIcon={<i className='ri-add-line' />}
            onClick={() => handleOpen()}
            sx={{ mt: 3, borderRadius: '8px' }}
          >
            {shared.AddFirstAction || (locale === 'ar' ? 'أضف أول إجراء' : 'Add First Action')}
          </Button>
        </Box>
      ) : (
        <Box sx={{ overflowX: 'auto', borderRadius: '12px', border: '1px solid', borderColor: 'divider' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 800 }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--mui-palette-action-hover)' }}>
                <th style={headerStyle}>{shared.ActionNumber || 'Action Number'}</th>
                <th style={headerStyle}>{shared.Title || 'Description'}</th>
                <th style={headerStyle}>{shared.ActionType || 'Type'}</th>
                <th style={headerStyle}>{shared.AssignedTo || 'Assigned To'}</th>
                <th style={headerStyle}>{shared.DueDate || 'Due Date'}</th>
                <th style={headerStyle}>
                  {shared.Priority === 'PRIORITY'
                    ? locale === 'ar'
                      ? 'الأولوية'
                      : 'Priority'
                    : shared.Priority || 'Priority'}
                </th>
                <th style={headerStyle}>{shared.Status || 'Status'}</th>
                <th style={{ ...headerStyle, width: 60, textAlign: 'center' }}>{shared.Actions || 'Actions'}</th>
              </tr>
            </thead>
            <tbody>
              {items.map((action: CorrectiveAction) => (
                <tr key={action.id} style={{ borderBottom: '1px solid var(--mui-palette-divider)' }}>
                  <td style={cellStyle}>
                    <Typography variant='body2' fontWeight={700} color='primary.main'>
                      {action.actionNumber}
                    </Typography>
                  </td>
                  <td style={cellStyle}>
                    <Typography variant='body2' sx={{ maxWidth: 280 }}>
                      {locale === 'ar' ? action.descriptionAr : action.description}
                    </Typography>
                  </td>
                  <td style={cellStyle}>
                    <Typography variant='body2' color='text.secondary'>
                      {action.actionTypeName}
                    </Typography>
                  </td>
                  <td style={cellStyle}>
                    <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                      <Typography variant='body2' fontWeight={600}>
                        {action.assignmentType === 'User' ? action.assignedToUserName : action.assignedToDepartmentName}
                      </Typography>
                      <Typography variant='caption' color='text.disabled'>
                        {action.assignmentType}
                      </Typography>
                    </Box>
                  </td>
                  <td style={cellStyle}>
                    <Typography variant='body2'>
                      {new Date(action.dueDate).toLocaleDateString(locale === 'ar' ? 'ar-SA' : 'en-US')}
                    </Typography>
                  </td>
                  <td style={cellStyle}>
                    <Chip
                      label={getPriorityLocalName(action.priority, locale as string, shared)}
                      size='small'
                      variant='tonal'
                      sx={{
                        fontWeight: 600,
                        bgcolor: `${getPriorityColor(action.priority)}22`,
                        color: getPriorityColor(action.priority),
                        border: `1px solid ${getPriorityColor(action.priority)}44`
                      }}
                    />
                  </td>
                  <td style={cellStyle}>
                    <Chip
                      label={action.statusName}
                      size='small'
                      color={getStatusColor(action.status)}
                      sx={{ fontWeight: 600 }}
                    />
                  </td>
                  <td style={{ ...cellStyle, textAlign: 'center' }}>
                    <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
                      {hasPermission('CorrectiveActions.Edit') && (
                        <IconButton size='small' onClick={() => handleOpen(action)}>
                          <i className='ri-pencil-line' />
                        </IconButton>
                      )}

                      {[0, 1, 2].includes(action.status) && (
                        <IconButton
                          size='small'
                          onClick={() => {
                            setOpenCompleteModal(true)
                            setActionMenuAction(action)
                          }}
                        >
                          <i className='ri-check-double-line' style={{ color: '#4caf50' }} />
                        </IconButton>
                      )}

                      {action.status === 3 && (
                        <IconButton
                          size='small'
                          onClick={() => {
                            setOpenApproveModal(true)
                            setActionMenuAction(action)
                          }}
                        >
                          <i className='ri-thumb-up-line' style={{ color: '#2196f3' }} />
                        </IconButton>
                      )}

                      <IconButton
                        size='small'
                        onClick={() => {
                          setActionMenuAction(action)
                          setOpenAttachmentsModal(true)
                        }}
                      >
                        <i className='ri-attachment-line' style={{ color: 'var(--mui-palette-text-secondary)' }} />
                      </IconButton>

                      {hasPermission('CorrectiveActions.Delete') && (
                        <IconButton
                          size='small'
                          onClick={() => {
                            setOpenDeleteModal(true)
                            setActionMenuAction(action)
                          }}
                        >
                          <i className='ri-delete-bin-line' style={{ color: '#f44336' }} />
                        </IconButton>
                      )}
                    </Box>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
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
            labelRowsPerPage={locale === 'ar' ? 'الصفوف في الصفحة:' : 'Rows per page:'}
          />
        </Box>
      )}

      {/* Add Action Dialog */}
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
            <i className='ri-add-circle-line' style={{ fontSize: 20 }} />
          </Box>
          <Box>
            <Typography variant='h6' fontWeight={700}>
              {selectedAction
                ? `${shared.EditAction || (locale === 'ar' ? 'تعديل الإجراء' : 'Edit Action')}: ${watch('actionNumber') || ''}`
                : `${shared.AddNewAction || (locale === 'ar' ? 'إضافة إجراء جديد' : 'Add New Action')}${watch('actionNumber') ? ': ' + watch('actionNumber') : ''}`}
            </Typography>
            <Typography variant='caption' color='text.disabled'>
              {shared.FillActionDetails ||
                (locale === 'ar' ? 'أدخل تفاصيل الإجراء المطلوب' : 'Fill in the details of the required action')}
            </Typography>
          </Box>
        </DialogTitle>

        <DialogContent dividers sx={{ pt: 4 }}>
          <form id='capa-form' onSubmit={handleSubmit(onSubmit)} noValidate>
            <Grid container spacing={5}>
              {/* Description EN */}
              <Grid size={{ xs: 12, md: 6 }}>
                <Controller
                  name='description'
                  control={control}
                  rules={{ required: shared.FieldRequired || 'Required' }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      required
                      multiline
                      rows={3}
                      variant='filled'
                      label={shared.DescriptionEn || (locale === 'ar' ? 'وصف الإجراء (EN)' : 'Action Description (EN)')}
                      error={!!errors.description}
                      helperText={errors.description?.message}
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
                      label={shared.DescriptionAr || (locale === 'ar' ? 'وصف الإجراء (AR)' : 'Action Description (AR)')}
                      inputProps={{ dir: 'rtl' }}
                    />
                  )}
                />
              </Grid>

              {/* Action Type */}
              <Grid size={{ xs: 12, md: 6 }}>
                <Controller
                  name='actionType'
                  control={control}
                  rules={{ required: shared.FieldRequired || 'Required' }}
                  render={({ field }) => (
                    <FormControl fullWidth variant='filled' required error={!!errors.actionType}>
                      <InputLabel>{shared.ActionType || (locale === 'ar' ? 'نوع الإجراء' : 'Action Type')}</InputLabel>
                      <Select {...field} value={field.value ?? ''}>
                        {ACTION_TYPES.map(t => (
                          <MenuItem key={t.id} value={t.id}>
                            {t.id === 1
                              ? shared.Elimination
                              : t.id === 2
                                ? shared.Substitution
                                : t.id === 3
                                  ? shared.EngineeringSolution
                                  : t.id === 4
                                    ? shared.AdministrativeSolution
                                    : shared.PPE}
                          </MenuItem>
                        ))}
                      </Select>
                      {errors.actionType && (
                        <Typography variant='caption' color='error' sx={{ mx: 4, mt: 1 }}>
                          {errors.actionType.message}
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
                  rules={{ required: shared.FieldRequired || 'Required' }}
                  render={({ field }) => (
                    <FormControl fullWidth variant='filled' required error={!!errors.priority}>
                      <InputLabel>{shared.Priority || (locale === 'ar' ? 'الأولوية' : 'Priority')}</InputLabel>
                      <Select {...field} value={field.value ?? ''}>
                        {PRIORITIES.map(p => (
                          <MenuItem key={p.id} value={p.id}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                              <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: p.color }} />
                              {getPriorityLocalName(p.id, locale as string, shared)}
                            </Box>
                          </MenuItem>
                        ))}
                      </Select>
                      {errors.priority && (
                        <Typography variant='caption' color='error' sx={{ mx: 4, mt: 1 }}>
                          {errors.priority.message}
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
                  rules={{ required: shared.FieldRequired || 'Required' }}
                  render={({ field }) => (
                    <AppReactDatepicker
                      selected={field.value}
                      onChange={field.onChange}
                      minDate={new Date()}
                      placeholderText='YYYY-MM-DD'
                      customInput={
                        <TextField
                          fullWidth
                          required
                          variant='filled'
                          label={shared.DueDate || (locale === 'ar' ? 'تاريخ الاستحقاق' : 'Due Date')}
                          error={!!errors.dueDate}
                          helperText={errors.dueDate?.message as any}
                        />
                      }
                    />
                  )}
                />
              </Grid>

              {/* Assignment Type Section with Highlight */}
              <Grid size={{ xs: 12 }}>
                <Box
                  sx={{
                    p: 6,
                    bgcolor: (theme: any) =>
                      theme.palette.mode === 'light' ? 'primary.lighter' : 'rgba(102, 108, 255, 0.1)',
                    borderRadius: '12px',
                    border: '1px solid',
                    borderColor: 'primary.light',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 4
                  }}
                >
                  <Box>
                    <Typography variant='subtitle2' fontWeight={700} sx={{ mb: 2 }}>
                      {shared.AssignmentType || (locale === 'ar' ? 'نوع الإسناد' : 'Assignment Type')}
                    </Typography>
                    <Controller
                      name='assignmentType'
                      control={control}
                      render={({ field }) => (
                        <ToggleButtonGroup
                          value={field.value}
                          exclusive
                          onChange={(_, val) => {
                            if (val) field.onChange(val)
                          }}
                          size='small'
                        >
                          <ToggleButton value='User' sx={{ px: 4 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                              <i className='ri-user-line' style={{ fontSize: 20, color: '#666cff' }} />
                              <Typography variant='body2' fontWeight={600}>
                                {locale === 'ar' ? 'مستخدم' : 'User'}
                              </Typography>
                            </Box>
                          </ToggleButton>
                          <ToggleButton value='Department' sx={{ px: 4 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                              <i className='ri-building-2-line' style={{ fontSize: 20, color: '#ffb400' }} />
                              <Typography variant='body2' fontWeight={600}>
                                {locale === 'ar' ? 'قسم' : 'Department'}
                              </Typography>
                            </Box>
                          </ToggleButton>
                        </ToggleButtonGroup>
                      )}
                    />
                  </Box>

                  <Box>
                    {assignmentType === 'User' ? (
                      <Controller
                        name='assignedToUserName'
                        control={control}
                        render={({ field }) => (
                          <UserPicker
                            value={field.value || ''}
                            onChange={(name, _, id) => {
                              field.onChange(name)
                              if (id) setValue('assignedToUserId' as any, id)
                            }}
                            label={locale === 'ar' ? 'اختر المسؤول' : 'Select Assignee'}
                            locale={locale}
                          />
                        )}
                      />
                    ) : (
                      <Controller
                        name='assignedToDepartmentId'
                        control={control}
                        render={({ field }) => (
                          <DepartmentPicker
                            value={field.value || ''}
                            onChange={field.onChange}
                            label={locale === 'ar' ? 'اختر القسم' : 'Select Department'}
                            locale={locale}
                          />
                        )}
                      />
                    )}
                  </Box>
                </Box>
              </Grid>
            </Grid>
          </form>
        </DialogContent>
        <DialogActions
          sx={{
            pt: 12,
            borderTop: '1px solid',
            borderColor: 'divider',

            minHeight: 100,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',

            gap: 2
          }}
        >
          <Button
            variant='outlined'
            color='secondary'
            onClick={handleClose}
            disabled={submitting}
            sx={{ minWidth: 120, borderRadius: '10px' }}
          >
            {shared.Cancel || 'Cancel'}
          </Button>
          <Button
            type='submit'
            form='capa-form'
            variant='contained'
            disabled={submitting}
            startIcon={submitting ? <CircularProgress size={18} color='inherit' /> : <i className='ri-save-line' />}
            sx={{ minWidth: 200, fontWeight: 700, borderRadius: '10px', py: 2.5 }}
          >
            {shared.AddAction || (locale === 'ar' ? 'إضافة الإجراء' : 'Add Action')}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Modal */}
      <Dialog open={openDeleteModal} onClose={() => setOpenDeleteModal(false)} maxWidth='xs' fullWidth>
        <DialogTitle>{shared.ConfirmDelete || 'Confirm Delete'}</DialogTitle>
        <DialogContent>
          <Typography>
            {locale === 'ar' ? 'هل أنت متأكد من حذف هذا الإجراء؟' : 'Are you sure you want to delete this action?'}
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDeleteModal(false)}>{shared.Cancel || 'Cancel'}</Button>
          <Button onClick={handleDelete} color='error' variant='contained' disabled={submitting}>
            {shared.Delete || 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Complete Action Modal */}
      <Dialog open={openCompleteModal} onClose={() => setOpenCompleteModal(false)} maxWidth='sm' fullWidth>
        <DialogTitle>{locale === 'ar' ? 'تنفيذ الإجراء التصحيحي' : 'Complete Corrective Action'}</DialogTitle>
        <DialogContent>
          <Typography sx={{ mb: 4, mt: 2 }}>
            {locale === 'ar'
              ? 'قم بإدخال توقيعك لتأكيد إنجاز هذا الإجراء.'
              : 'Please enter your signature to confirm completion.'}
          </Typography>
          <Box sx={{ mt: 2 }}>
            <SignaturePadField value={signature} onChange={setSignature} />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenCompleteModal(false)}>{shared.Cancel || 'Cancel'}</Button>
          <Button onClick={handleComplete} color='success' variant='contained' disabled={submitting || !signature}>
            {locale === 'ar' ? 'تأكيد الإنجاز' : 'Confirm Completion'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Approve Action Modal */}
      <Dialog open={openApproveModal} onClose={() => setOpenApproveModal(false)} maxWidth='xs' fullWidth>
        <DialogTitle>{locale === 'ar' ? 'اعتماد الإجراء' : 'Approve Action'}</DialogTitle>
        <DialogContent>
          <Typography sx={{ mt: 2 }}>
            {locale === 'ar' ? 'هل أنت متأكد من اعتماد هذا الإجراء؟' : 'Are you sure you want to approve this action?'}
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenApproveModal(false)}>{shared.Cancel || 'Cancel'}</Button>
          <Button onClick={handleApprove} color='info' variant='contained' disabled={submitting}>
            {locale === 'ar' ? 'اعتماد' : 'Approve'}
          </Button>
        </DialogActions>
      </Dialog>

      <ActionAttachmentsModal
        open={openAttachmentsModal}
        onClose={() => setOpenAttachmentsModal(false)}
        actionId={actionMenuAction?.id || ''}
        actionNumber={actionMenuAction?.actionNumber || ''}
        locale={locale as string}
      />
    </Box>
  )
}

const headerStyle: React.CSSProperties = {
  textAlign: 'start',
  padding: '12px 16px',
  fontSize: '0.75rem',
  fontWeight: 700,
  textTransform: 'uppercase',
  letterSpacing: '0.5px',
  color: 'var(--mui-palette-text-secondary)'
}

const cellStyle: React.CSSProperties = {
  padding: '12px 16px',
  verticalAlign: 'middle'
}

export default CorrectiveActionsSection
