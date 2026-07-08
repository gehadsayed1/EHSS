'use client'

import React, { useEffect, useMemo } from 'react'

import { useParams } from 'next/navigation'

import { useForm, Controller } from 'react-hook-form'
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  Autocomplete,
  TextField,
  CircularProgress,
  IconButton,
  ToggleButton,
  ToggleButtonGroup,
  Divider,
  alpha,
  useTheme
} from '@mui/material'
import { X, PlusCircle } from 'lucide-react'

import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'

import BilingualField from '@/components/form/BilingualField'
import { createAuditFinding } from '@/services/operations-safety-services/audits'
import type { CreateAuditFindingModel, TemplateFindingItemModel } from '@/services/operations-safety-services/audits/types'
import { useAuditTranslations } from '@/hooks/useAuditTranslations'
import { useToast } from '../../useToast'
import { getApiErrorMessage } from '../utils/getApiErrorMessage'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

type AddMode = 'template' | 'custom'

type FormValues = {
  templateItem: TemplateFindingItemModel | null
  findingEn: string
  findingAr: string
  recommendationEn: string
  recommendationAr: string
  correctiveActionEn: string
  correctiveActionAr: string
  dueDate: string
}

interface AddAuditFindingDialogProps {
  open: boolean
  onClose: () => void
  auditId: string
  templateFindings: TemplateFindingItemModel[]
  onCreated: () => void
}

const AddAuditFindingDialog: React.FC<AddAuditFindingDialogProps> = ({
  open,
  onClose,
  auditId,
  templateFindings,
  onCreated
}) => {
  const { lang } = useParams()
  const isAr = lang === 'ar'
  const t = useAuditTranslations()
  const addT = (t as { runtimeFindings?: { add?: Record<string, string> } })?.runtimeFindings?.add || {}
  const { showToast, ToastElement } = useToast()
  const theme = useTheme()

  const [mode, setMode] = React.useState<AddMode>('template')
  const [submitting, setSubmitting] = React.useState(false)

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors }
  } = useForm<FormValues>({
    defaultValues: {
      templateItem: null,
      findingEn: '',
      findingAr: '',
      recommendationEn: '',
      recommendationAr: '',
      correctiveActionEn: '',
      correctiveActionAr: '',
      dueDate: ''
    }
  })

  const templateItem = watch('templateItem')

  const templateOptions = useMemo(
    () => templateFindings.filter(f => f.finding?.trim()),
    [templateFindings]
  )

  useEffect(() => {
    if (!open) {
      reset()
      setMode(templateOptions.length ? 'template' : 'custom')
    }
  }, [open, reset, templateOptions.length])

  useEffect(() => {
    if (mode !== 'template' || !templateItem) return

    setValue('findingEn', templateItem.finding || '')
    setValue('findingAr', templateItem.findingAr || '')
    setValue('recommendationEn', templateItem.recommendation || '')
    setValue('recommendationAr', templateItem.recommendationAr || '')
  }, [mode, templateItem, setValue])

  const onSubmit = async (data: FormValues) => {
    setSubmitting(true)

    try {
      const payload: CreateAuditFindingModel = {
        auditId,
        finding: data.findingEn.trim(),
        findingAr: data.findingAr.trim() || undefined,
        recommendation: data.recommendationEn.trim(),
        recommendationAr: data.recommendationAr.trim() || undefined,
        correctiveAction: data.correctiveActionEn.trim() || undefined,
        correctiveActionAr: data.correctiveActionAr.trim() || undefined,
        dueDate: data.dueDate || undefined
      }

      if (mode === 'template' && data.templateItem?.id) {
        payload.findingId = data.templateItem.id
      }

      await createAuditFinding(payload)
      showToast(addT.success || (isAr ? 'تمت إضافة الملاحظة' : 'Finding added'), 'success')
      onCreated()
      onClose()
    } catch (err) {
      showToast(
        getApiErrorMessage(err, addT.error || (isAr ? 'فشل إضافة الملاحظة' : 'Failed to add finding')),
        'error'
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      {ToastElement}
      <Dialog open={open} onClose={onClose} fullWidth maxWidth='md' sx={{ '& .MuiDialog-paper': { borderRadius: '16px' } }}>
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', px: 4, pt: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                p: 1,
                borderRadius: '8px',
                bgcolor: alpha(theme.palette.primary.main, 0.1),
                color: 'primary.main'
              }}
            >
              <PlusCircle size={22} />
            </Box>
            <Typography variant='h6' component='span' fontWeight={700}>
              {addT.title || (isAr ? 'إضافة ملاحظة تدقيق' : 'Add Audit Finding')}
            </Typography>
          </Box>
          <IconButton onClick={onClose} size='small'>
            <X size={20} />
          </IconButton>
        </DialogTitle>

        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogContent sx={{ px: 4 }}>
            <ToggleButtonGroup
              exclusive
              value={mode}
              onChange={(_, val) => val && setMode(val)}
              size='small'
              sx={{ mb: 3 }}
            >
              <ToggleButton value='template' disabled={!templateOptions.length}>
                {addT.fromTemplate || (isAr ? 'من القالب' : 'From template')}
              </ToggleButton>
              <ToggleButton value='custom'>
                {addT.custom || (isAr ? 'مخصصة' : 'Custom')}
              </ToggleButton>
            </ToggleButtonGroup>

            {mode === 'template' && (
              <Controller
                name='templateItem'
                control={control}
                rules={{ required: addT.selectTemplate || (isAr ? 'اختر ملاحظة من القالب' : 'Select a template finding') }}
                render={({ field }) => (
                  <Autocomplete
                    options={templateOptions}
                    value={field.value}
                    onChange={(_, val) => field.onChange(val)}
                    getOptionLabel={opt =>
                      isAr ? opt.findingAr || opt.finding : opt.finding
                    }
                    isOptionEqualToValue={(a, b) => a.id === b.id && a.finding === b.finding}
                    renderInput={params => (
                      <TextField
                        {...params}
                        label={addT.templateLabel || (isAr ? 'ملاحظة معرّفة من القالب' : 'Template finding')}
                        error={!!errors.templateItem}
                        helperText={errors.templateItem?.message}
                      />
                    )}
                    sx={{ mb: 3 }}
                  />
                )}
              />
            )}

            <BilingualField
              label={addT.findingLabel || (isAr ? 'المخالفة / الملاحظة' : 'Finding')}
              enName='findingEn'
              arName='findingAr'
              control={control}
              enRules={{ required: isAr ? 'مطلوب' : 'Required' }}
              arRules={{}}
              enError={errors.findingEn?.message}
              arError={errors.findingAr?.message}
              multiline
              rows={2}
              defaultLang={isAr ? 'ar' : 'en'}
            />

            <Box sx={{ mt: 3 }}>
              <BilingualField
                label={addT.recommendationLabel || (isAr ? 'التوصية' : 'Recommendation')}
                enName='recommendationEn'
                arName='recommendationAr'
                control={control}
                enRules={{ required: isAr ? 'مطلوب' : 'Required' }}
                arRules={{}}
                enError={errors.recommendationEn?.message}
                arError={errors.recommendationAr?.message}
                multiline
                rows={2}
                defaultLang={isAr ? 'ar' : 'en'}
              />
            </Box>

            <Divider sx={{ my: 3 }} />

            <BilingualField
              label={addT.correctiveLabel || (isAr ? 'الإجراء التصحيحي' : 'Corrective action')}
              enName='correctiveActionEn'
              arName='correctiveActionAr'
              control={control}
              multiline
              rows={2}
              defaultLang={isAr ? 'ar' : 'en'}
            />

            <Box sx={{ mt: 3 }}>
              <Controller
                name='dueDate'
                control={control}
                render={({ field }) => (
                  <AppReactDatepicker
                    selected={field.value ? new Date(field.value) : null}
                    onChange={(date: Date | null) => field.onChange(date ? date.toISOString().split('T')[0] : '')}
                    dateFormat='dd/MM/yyyy'
                    customInput={
                      <TextField
                        fullWidth
                        label={addT.dueDate || (isAr ? 'تاريخ الاستحقاق' : 'Due date')}
                        InputLabelProps={{ shrink: true }}
                      />
                    }
                  />
                )}
              />
            </Box>
          </DialogContent>

          <DialogActions sx={{ px: 4, pb: 3 }}>
            <Button onClick={onClose} disabled={submitting}>
              {addT.cancel || (isAr ? 'إلغاء' : 'Cancel')}
            </Button>
            <PermissionGate permission={PERMISSIONS.AUDITS.CREATE}>
              <Button type='submit' variant='contained' disabled={submitting} sx={{ minWidth: 120 }}>
                {submitting ? <CircularProgress size={22} /> : addT.submit || (isAr ? 'إضافة' : 'Add')}
              </Button>
            </PermissionGate>
          </DialogActions>
        </form>
      </Dialog>
    </>
  )
}

export default AddAuditFindingDialog
