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
  Autocomplete
} from '@mui/material'
import Grid from '@mui/material/Grid'

import { toast } from 'react-hot-toast'
import { useForm, Controller } from 'react-hook-form'

import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'
import { useDictionary } from '@/contexts/DictionaryContext'
import { useCorrectiveActions } from '@/hooks/useCorrectiveActions'
import { createCorrectiveAction } from '@/services/incident'
import UserPicker from '@/components/ssmsComponents/UserPicker'
import { getDepartments } from '@/services/departmentService'
import type { CorrectiveAction } from '@/types/incidents'

type Props = {
  incidentId: string
  locale: string
}

type FormValues = {
  description: string
  descriptionAr: string
  actionType: number | ''
  priority: number | ''
  assignmentType: 'User' | 'Department'
  assignedToUserName: string
  assignedToDepartmentId: string
  dueDate: Date | null
}

const ACTION_TYPES = [
  { id: 1, nameEn: 'Corrective', nameAr: 'تصحيحية' },
  { id: 2, nameEn: 'Preventive', nameAr: 'وقائية' },
  { id: 3, nameEn: 'Improvement', nameAr: 'تحسينية' }
]

const PRIORITIES = [
  { id: 1, nameEn: 'Low', nameAr: 'منخفضة', color: '#4caf50' },
  { id: 2, nameEn: 'Medium', nameAr: 'متوسطة', color: '#ff9800' },
  { id: 3, nameEn: 'High', nameAr: 'عالية', color: '#f44336' },
  { id: 4, nameEn: 'Critical', nameAr: 'حرجة', color: '#9c27b0' }
]

const getPriorityColor = (priority: number) =>
  PRIORITIES.find(p => p.id === priority)?.color || 'default'

const getStatusColor = (status: number) => {
  const map: Record<number, string> = { 1: 'default', 2: 'info', 3: 'success', 4: 'error' }

  return (map[status] || 'default') as any
}

const DepartmentPicker = ({ label, value, onChange, locale }: {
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

    return () => { active = false }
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

const CorrectiveActionsSection = ({ incidentId, locale }: Props) => {
  const dictionary = useDictionary()
  const shared = (dictionary['shared'] as any) || {}

  const { items, loading, refetch } = useCorrectiveActions({ incidentId })
  const [openDialog, setOpenDialog] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const {
    control,
    handleSubmit,
    reset,
    watch,
    formState: { errors }
  } = useForm<FormValues>({
    defaultValues: {
      description: '',
      descriptionAr: '',
      actionType: '',
      priority: '',
      assignmentType: 'User',
      assignedToUserName: '',
      assignedToDepartmentId: '',
      dueDate: null
    }
  })

  const assignmentType = watch('assignmentType')

  const handleOpen = () => setOpenDialog(true)

  const handleClose = () => {
    if (submitting) return
    setOpenDialog(false)
    reset()
  }

  const onSubmit = async (data: FormValues) => {
    if (!data.actionType || !data.priority || !data.dueDate) {
      toast.error(shared.FillRequiredFields || 'Please fill in all required fields')

      return
    }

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
      await createCorrectiveAction({
        incidentId,
        description: data.description,
        descriptionAr: data.descriptionAr,
        actionType: data.actionType as number,
        priority: data.priority as number,
        assignmentType: data.assignmentType,

        // UserPicker returns full name; send as assignedToUserId with name fallback
        assignedToUserId: data.assignmentType === 'User' ? data.assignedToUserName : null,
        assignedToDepartmentId: data.assignmentType === 'Department' ? data.assignedToDepartmentId : null,
        dueDate: (data.dueDate as Date).toISOString().split('T')[0]
      })

      toast.success(shared.ActionCreatedSuccess || 'Corrective action created successfully')
      handleClose()
      refetch()
    } catch (error: any) {
      toast.error(error?.response?.data?.message || shared.Error || 'Failed to create corrective action')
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

        <Button
          variant='contained'
          startIcon={<i className='ri-add-line' />}
          onClick={handleOpen}
          sx={{ borderRadius: '10px', fontWeight: 700 }}
        >
          {shared.AddAction || (locale === 'ar' ? 'إضافة إجراء' : 'Add Action')}
        </Button>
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
            onClick={handleOpen}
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
                <th style={headerStyle}>{shared.Priority || 'Priority'}</th>
                <th style={headerStyle}>{shared.Status || 'Status'}</th>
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
                      label={action.priorityName}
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
                </tr>
              ))}
            </tbody>
          </table>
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
              {shared.AddNewAction || (locale === 'ar' ? 'إضافة إجراء تصحيحي جديد' : 'Add New Corrective Action')}
            </Typography>
            <Typography variant='caption' color='text.disabled'>
              {shared.FillActionDetails || (locale === 'ar' ? 'أدخل تفاصيل الإجراء المطلوب' : 'Fill in the details of the required action')}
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
                      label={locale === 'ar' ? 'وصف الإجراء (EN)' : 'Action Description (EN)'}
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
                      label={locale === 'ar' ? 'وصف الإجراء (AR)' : 'Action Description (AR)'}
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
                      <InputLabel>{locale === 'ar' ? 'نوع الإجراء' : 'Action Type'}</InputLabel>
                      <Select {...field}>
                        {ACTION_TYPES.map(t => (
                          <MenuItem key={t.id} value={t.id}>
                            {locale === 'ar' ? t.nameAr : t.nameEn}
                          </MenuItem>
                        ))}
                      </Select>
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
                      <InputLabel>{locale === 'ar' ? 'الأولوية' : 'Priority'}</InputLabel>
                      <Select {...field}>
                        {PRIORITIES.map(p => (
                          <MenuItem key={p.id} value={p.id}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                              <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: p.color }} />
                              {locale === 'ar' ? p.nameAr : p.nameEn}
                            </Box>
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  )}
                />
              </Grid>

              {/* Due Date */}
              <Grid size={{ xs: 12, md: 6 }}>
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
                          label={locale === 'ar' ? 'تاريخ الاستحقاق' : 'Due Date'}
                          error={!!errors.dueDate}
                          helperText={errors.dueDate?.message}
                        />
                      }
                    />
                  )}
                />
              </Grid>

              {/* Assignment Type Toggle */}
              <Grid size={{ xs: 12 }}>
                <Typography variant='subtitle2' fontWeight={700} sx={{ mb: 2 }}>
                  {locale === 'ar' ? 'نوع الإسناد' : 'Assignment Type'}
                </Typography>
                <Controller
                  name='assignmentType'
                  control={control}
                  render={({ field }) => (
                    <ToggleButtonGroup
                      value={field.value}
                      exclusive
                      onChange={(_, val) => { if (val) field.onChange(val) }}
                      size='small'
                      sx={{ mb: 4 }}
                    >
                      <ToggleButton value='User' sx={{ px: 4, fontWeight: 600 }}>
                        <i className='ri-user-line' style={{ marginRight: 8 }} />
                        {locale === 'ar' ? 'مستخدم' : 'User'}
                      </ToggleButton>
                      <ToggleButton value='Department' sx={{ px: 4, fontWeight: 600 }}>
                        <i className='ri-building-2-line' style={{ marginRight: 8 }} />
                        {locale === 'ar' ? 'قسم' : 'Department'}
                      </ToggleButton>
                    </ToggleButtonGroup>
                  )}
                />

                {assignmentType === 'User' ? (
                  <Controller
                    name='assignedToUserName'
                    control={control}
                    render={({ field }) => (
                      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5 }}>
                        <Box sx={{ flex: 1 }}>
                          <UserPicker
                            value={field.value}
                            onChange={(name) => field.onChange(name)}
                            label={locale === 'ar' ? 'اختر المسؤول' : 'Select Assignee'}
                          />
                        </Box>
                      </Box>
                    )}
                  />
                ) : (
                  <Controller
                    name='assignedToDepartmentId'
                    control={control}
                    render={({ field }) => (
                      <DepartmentPicker
                        value={field.value}
                        onChange={field.onChange}
                        label={locale === 'ar' ? 'اختر القسم' : 'Select Department'}
                        locale={locale}
                      />
                    )}
                  />
                )}
              </Grid>

            </Grid>
          </form>
        </DialogContent>

        <DialogActions sx={{ px: 6, py: 4, borderTop: '1px solid', borderColor: 'divider', justifyContent: 'space-between' }}>
          <Button variant='outlined' color='secondary' onClick={handleClose} disabled={submitting} sx={{ minWidth: 120, borderRadius: '10px' }}>
            {shared.Cancel || 'Cancel'}
          </Button>
          <Button
            type='submit'
            form='capa-form'
            variant='contained'
            disabled={submitting}
            startIcon={submitting ? <CircularProgress size={18} color='inherit' /> : <i className='ri-save-line' />}
            sx={{ minWidth: 180, fontWeight: 700, borderRadius: '10px', py: 1.5 }}
          >
            {shared.AddAction || (locale === 'ar' ? 'إضافة الإجراء' : 'Add Action')}
          </Button>
        </DialogActions>
      </Dialog>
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
