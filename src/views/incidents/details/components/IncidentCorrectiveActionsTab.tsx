'use client'

import { useEffect, useState } from 'react'

import { useParams } from 'next/navigation'

import { Controller, useForm } from 'react-hook-form'
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  IconButton,
  MenuItem,
  TextField,
  Tooltip,
  Typography
} from '@mui/material'
import { toast } from 'react-hot-toast'

import { useDictionary } from '@/contexts/DictionaryContext'
import {
  getIncidentCorrectiveActions,
  updateCorrectiveActionSimple,
  deleteCorrectiveAction
} from '@/services/incident'
import BilingualField from '@/components/form/BilingualField'
import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'

const PRIORITIES = [
  { id: 0, nameEn: 'High', nameAr: 'عالية', color: 'error' as const },
  { id: 1, nameEn: 'Medium', nameAr: 'متوسطة', color: 'warning' as const },
  { id: 2, nameEn: 'Low', nameAr: 'منخفضة', color: 'success' as const },
  { id: 3, nameEn: 'Critical', nameAr: 'حرجة', color: 'secondary' as const }
]

type CAItem = {
  id: string
  description?: string
  descriptionAr?: string
  dueDate?: string
  priority?: number
  [key: string]: any
}

type Props = {
  incidentId: string
}

const IncidentCorrectiveActionsTab = ({ incidentId }: Props) => {
  const { lang: locale } = useParams()
  const dictionary = useDictionary()
  const isArabic = locale === 'ar'
  const shared = (dictionary['shared'] as any) || {}

  const [loading, setLoading] = useState(true)
  const [actions, setActions] = useState<CAItem[]>([])
  const [editItem, setEditItem] = useState<CAItem | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm()

  const fetchActions = async () => {
    setLoading(true)
    try {
      const data = await getIncidentCorrectiveActions(incidentId)

      setActions(data)
    } catch {
      setActions([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchActions()
  }, [incidentId])

  const handleOpenEdit = (action: CAItem) => {
    setEditItem(action)
    reset({
      description: action.description || '',
      descriptionAr: action.descriptionAr || '',
      dueDate: action.dueDate ? new Date(action.dueDate) : null,
      priority: action.priority ?? ''
    })
  }

  const handleSave = handleSubmit(async data => {
    if (!editItem) return
    setSaving(true)
    try {
      await updateCorrectiveActionSimple(editItem.id, {
        id: editItem.id,
        description: data.description || '',
        descriptionAr: data.descriptionAr || '',
        dueDate: data.dueDate ? (data.dueDate as Date).toISOString() : new Date().toISOString(),
        priority: Number(data.priority)
      })
      toast.success(isArabic ? 'تم التحديث بنجاح' : 'Updated successfully')
      setEditItem(null)
      fetchActions()
    } catch {
      toast.error(isArabic ? 'حدث خطأ أثناء التحديث' : 'Update failed')
    } finally {
      setSaving(false)
    }
  })

  const handleDelete = async (id: string) => {
    setDeletingId(id)
    try {
      await deleteCorrectiveAction(id)
      toast.success(isArabic ? 'تم الحذف بنجاح' : 'Deleted successfully')
      setConfirmDeleteId(null)
      fetchActions()
    } catch {
      toast.error(isArabic ? 'حدث خطأ أثناء الحذف' : 'Delete failed')
    } finally {
      setDeletingId(null)
    }
  }

  const getPriority = (id?: number) => PRIORITIES.find(p => p.id === id)

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
        <CircularProgress />
      </Box>
    )
  }

  if (actions.length === 0) {
    return (
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          py: 12,
          gap: 2,
          color: 'text.secondary'
        }}
      >
        <Box
          sx={{
            width: 80,
            height: 80,
            borderRadius: '50%',
            bgcolor: 'action.hover',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          <i className='ri-checkbox-circle-line' style={{ fontSize: '2.5rem', color: 'var(--mui-palette-primary-main)' }} />
        </Box>
        <Typography variant='h6' color='text.primary' fontWeight={600}>
          {isArabic ? 'لا توجد إجراءات تصحيحية' : 'No Corrective Actions'}
        </Typography>
        <Typography variant='body2' color='text.secondary' textAlign='center' maxWidth={320}>
          {isArabic
            ? 'ابدأ الإجراء من خلال إضافة تقرير التحقيق أولاً'
            : 'Start the action by completing the investigation report first'}
        </Typography>
      </Box>
    )
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Typography variant='subtitle1' fontWeight={700}>
          {isArabic ? 'الإجراءات التصحيحية' : 'Corrective Actions'}{' '}
          <Chip label={actions.length} size='small' color='primary' sx={{ borderRadius: '6px', ml: 1 }} />
        </Typography>
        <Tooltip title={isArabic ? 'تحديث' : 'Refresh'}>
          <IconButton size='small' onClick={fetchActions}>
            <i className='ri-refresh-line' />
          </IconButton>
        </Tooltip>
      </Box>

      {/* Actions List */}
      {actions.map(action => {
        const priority = getPriority(action.priority)

        return (
          <Box
            key={action.id}
            sx={{
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: 1,
              p: 4,
              display: 'flex',
              gap: 3,
              alignItems: 'flex-start'
            }}
          >
            {/* Priority indicator */}
            <Box
              sx={{
                width: 4,
                alignSelf: 'stretch',
                borderRadius: 4,
                bgcolor: priority ? `${priority.color}.main` : 'divider',
                flexShrink: 0
              }}
            />

            {/* Content */}
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1, flexWrap: 'wrap' }}>
                {priority && (
                  <Chip
                    label={isArabic ? priority.nameAr : priority.nameEn}
                    size='small'
                    color={priority.color}
                    variant='tonal'
                    sx={{ borderRadius: '4px', fontWeight: 600 }}
                  />
                )}
                {action.dueDate && (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: 'text.secondary' }}>
                    <i className='ri-calendar-line' style={{ fontSize: '0.85rem' }} />
                    <Typography variant='caption'>
                      {new Date(action.dueDate).toLocaleDateString(isArabic ? 'ar-SA' : 'en-US', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric'
                      })}
                    </Typography>
                  </Box>
                )}
              </Box>

              <Typography variant='body2' color='text.primary' sx={{ wordBreak: 'break-word' }}>
                {isArabic ? action.descriptionAr || action.description : action.description || action.descriptionAr}
              </Typography>

              {action.description && action.descriptionAr && (
                <Typography variant='caption' color='text.disabled' sx={{ mt: 0.5, display: 'block', wordBreak: 'break-word' }}>
                  {isArabic ? action.description : action.descriptionAr}
                </Typography>
              )}
            </Box>

            {/* Actions */}
            <Box sx={{ display: 'flex', gap: 1, flexShrink: 0 }}>
              <Tooltip title={shared.Edit || (isArabic ? 'تعديل' : 'Edit')}>
                <IconButton size='small' color='primary' onClick={() => handleOpenEdit(action)}>
                  <i className='ri-edit-line' />
                </IconButton>
              </Tooltip>
              <Tooltip title={shared.Delete || (isArabic ? 'حذف' : 'Delete')}>
                <IconButton
                  size='small'
                  color='error'
                  onClick={() => setConfirmDeleteId(action.id)}
                  disabled={deletingId === action.id}
                >
                  {deletingId === action.id ? (
                    <CircularProgress size={14} color='inherit' />
                  ) : (
                    <i className='ri-delete-bin-line' />
                  )}
                </IconButton>
              </Tooltip>
            </Box>
          </Box>
        )
      })}

      {/* Edit Dialog */}
      <Dialog open={Boolean(editItem)} onClose={() => !saving && setEditItem(null)} maxWidth='sm' fullWidth>
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <i className='ri-edit-line' style={{ color: 'var(--mui-palette-primary-main)' }} />
          {isArabic ? 'تعديل الإجراء التصحيحي' : 'Edit Corrective Action'}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 4 }}>
            <BilingualField
              label={shared.Description || (isArabic ? 'الوصف' : 'Description')}
              enName='description'
              arName='descriptionAr'
              control={control}
              enError={(errors?.description as any)?.message}
              arError={(errors?.descriptionAr as any)?.message}
              multiline
              rows={3}
            />

            <Grid container spacing={3}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Controller
                  name='dueDate'
                  control={control}
                  rules={{ required: shared.FieldRequired || (isArabic ? 'مطلوب' : 'Required') }}
                  render={({ field }) => (
                    <AppReactDatepicker
                      selected={field.value}
                      onChange={field.onChange}
                      minDate={new Date()}
                      placeholderText='YYYY-MM-DD'
                      customInput={
                        <TextField
                          fullWidth
                          variant='filled'
                          label={shared.DueDate || (isArabic ? 'تاريخ الاستحقاق' : 'Due Date')}
                          error={Boolean(errors.dueDate)}
                          helperText={(errors.dueDate as any)?.message}
                        />
                      }
                    />
                  )}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <Controller
                  name='priority'
                  control={control}
                  rules={{ required: shared.FieldRequired || (isArabic ? 'مطلوب' : 'Required') }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      select
                      fullWidth
                      variant='filled'
                      label={shared.Priority || (isArabic ? 'الأولوية' : 'Priority')}
                      error={Boolean(errors.priority)}
                      helperText={(errors.priority as any)?.message}
                    >
                      {PRIORITIES.map(p => (
                        <MenuItem key={p.id} value={p.id}>
                          {isArabic ? p.nameAr : p.nameEn}
                        </MenuItem>
                      ))}
                    </TextField>
                  )}
                />
              </Grid>
            </Grid>
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button variant='outlined' color='secondary' onClick={() => setEditItem(null)} disabled={saving}>
            {shared.Cancel || (isArabic ? 'إلغاء' : 'Cancel')}
          </Button>
          <Button variant='contained' onClick={handleSave} disabled={saving}>
            {saving ? <CircularProgress size={20} color='inherit' /> : shared.Save || (isArabic ? 'حفظ' : 'Save')}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Confirm Delete Dialog */}
      <Dialog open={Boolean(confirmDeleteId)} onClose={() => setConfirmDeleteId(null)} maxWidth='xs' fullWidth>
        <DialogTitle>{isArabic ? 'تأكيد الحذف' : 'Confirm Delete'}</DialogTitle>
        <DialogContent>
          <Typography variant='body2'>
            {isArabic ? 'هل أنت متأكد من حذف هذا الإجراء؟' : 'Are you sure you want to delete this action?'}
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button variant='outlined' color='secondary' onClick={() => setConfirmDeleteId(null)}>
            {shared.Cancel || (isArabic ? 'إلغاء' : 'Cancel')}
          </Button>
          <Button
            variant='contained'
            color='error'
            onClick={() => confirmDeleteId && handleDelete(confirmDeleteId)}
            disabled={Boolean(deletingId)}
          >
            {deletingId ? <CircularProgress size={20} color='inherit' /> : shared.Delete || (isArabic ? 'حذف' : 'Delete')}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}

export default IncidentCorrectiveActionsTab
