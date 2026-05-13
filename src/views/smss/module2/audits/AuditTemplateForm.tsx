'use client'

import { useEffect, useState } from 'react'

import {
  Dialog,
  DialogTitle,
  DialogContent,
  Grid,
  TextField,
  Button,
  Box,
  Divider,
  CardActions,
  Switch,
  FormControlLabel,
  MenuItem,
  CircularProgress
} from '@mui/material'
import { Controller, useForm } from 'react-hook-form'
import { valibotResolver } from '@hookform/resolvers/valibot'
import * as v from 'valibot'
import { FileText, Save, X } from 'lucide-react'
import { useParams } from 'next/navigation'

import { useAuditTranslations } from '@/hooks/useAuditTranslations'
import { createAuditTemplate, updateAuditTemplate, getAuditTypes } from '@/services/operations-safety-services/audits'
import type { AuditType, AuditTemplateListItemDTO } from '@/services/operations-safety-services/audits/types'
import { useToast } from '../../useToast'

export const AuditTemplateSchema = v.object({
  name: v.pipe(v.string(), v.minLength(1, 'English name is required')),
  nameAr: v.pipe(v.string(), v.minLength(1, 'الاسم بالعربي مطلوب')),
  description: v.optional(v.string()),
  descriptionAr: v.optional(v.string()),
  auditTypeId: v.pipe(v.number(), v.minValue(1, 'Audit type is required')),
  isActive: v.boolean()
})

export type AuditTemplateSchemaType = v.InferOutput<typeof AuditTemplateSchema>

type Props = {
  open: boolean
  setOpen: (open: boolean) => void
  mode?: 'add' | 'edit'
  initialData?: AuditTemplateListItemDTO | null
  onSuccess?: () => void
}

const AuditTemplateForm = ({ open, setOpen, mode = 'add', initialData, onSuccess }: Props) => {
  const isEdit = mode === 'edit'
  const t = useAuditTranslations()
  const { lang } = useParams()
  const langValue = Array.isArray(lang) ? lang[0] : lang
  const { showToast, ToastElement } = useToast()

  const [auditTypes, setAuditTypes] = useState<AuditType[]>([])
  const [loadingTypes, setLoadingTypes] = useState(false)

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting }
  } = useForm<AuditTemplateSchemaType>({
    resolver: valibotResolver(AuditTemplateSchema),
    defaultValues: {
      name: '',
      nameAr: '',
      description: '',
      descriptionAr: '',
      auditTypeId: 0,
      isActive: true
    }
  })

  // Load Audit Types
  useEffect(() => {
    if (open && auditTypes.length === 0) {
      const loadTypes = async () => {
        setLoadingTypes(true)
        try {
          const types = await getAuditTypes()
          setAuditTypes(types)
        } catch (err) {
          showToast('Failed to load audit types', 'error')
        } finally {
          setLoadingTypes(false)
        }
      }
      loadTypes()
    }
  }, [open, auditTypes.length, showToast])

  // Sync Form with Initial Data
  useEffect(() => {
    if (open) {
      if (isEdit && initialData) {
        reset({
          name: initialData.name,
          nameAr: initialData.nameAr,
          description: initialData.description || '',
          descriptionAr: initialData.descriptionAr || '',
          auditTypeId: initialData.auditTypeId,
          isActive: initialData.isActive
        })
      } else {
        reset({
          name: '',
          nameAr: '',
          description: '',
          descriptionAr: '',
          auditTypeId: 0,
          isActive: true
        })
      }
    }
  }, [open, isEdit, initialData, reset])

  const handleClose = () => {
    setOpen(false)
  }

  const onSubmit = async (data: AuditTemplateSchemaType) => {
    try {
      if (isEdit && initialData) {
        await updateAuditTemplate(initialData.id, {
          ...data,
          id: initialData.id,
          findings: [] // Not handled in this basic form
        })
        showToast(t('auditModule.common.updateSuccess'), 'success')
      } else {
        await createAuditTemplate({
          ...data,
          findings: []
        })
        showToast(t('auditModule.common.createSuccess'), 'success')
      }
      onSuccess?.()
      handleClose()
    } catch (error) {
      showToast(t('auditModule.common.saveFailed'), 'error')
    }
  }

  return (
    <Dialog
      fullWidth
      open={open}
      onClose={handleClose}
      maxWidth='md'
      scroll='body'
      sx={{ '& .MuiDialog-paper': { borderRadius: '12px' } }}
    >
      <DialogTitle sx={{ p: 4, display: 'flex', alignItems: 'center', gap: 2 }}>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 44,
            height: 44,
            borderRadius: '10px',
            bgcolor: 'primary.light',
            color: 'primary.main'
          }}
        >
          <FileText size={24} />
        </Box>
        <Box>
          <Box sx={{ fontWeight: 700, fontSize: '1.25rem' }}>
            {isEdit ? t('auditModule.templates.add-new') : t('auditModule.templates.add-new')}
          </Box>
          <Box sx={{ fontSize: '0.875rem', color: 'text.secondary' }}>
            {isEdit ? 'Update template details' : 'Create a new audit checklist template'}
          </Box>
        </Box>
      </DialogTitle>

      <DialogContent sx={{ p: 4, pt: 0 }}>
        <form onSubmit={handleSubmit(onSubmit)}>
          <Grid container spacing={4} sx={{ mt: 1 }}>
            {/* Active Status */}
            <Grid item xs={12}>
              <Controller
                name='isActive'
                control={control}
                render={({ field }) => (
                  <FormControlLabel
                    control={<Switch checked={field.value} onChange={e => field.onChange(e.target.checked)} />}
                    label={t('auditModule.templates.status')}
                  />
                )}
              />
            </Grid>

            {/* Names */}
            <Grid item xs={12} sm={6}>
              <Controller
                name='name'
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label={t('auditModule.templates.name') + ' (EN)'}
                    error={!!errors.name}
                    helperText={errors.name?.message}
                  />
                )}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <Controller
                name='nameAr'
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label={t('auditModule.templates.name') + ' (AR)'}
                    error={!!errors.nameAr}
                    helperText={errors.nameAr?.message}
                    dir='rtl'
                  />
                )}
              />
            </Grid>

            {/* Audit Type */}
            <Grid item xs={12}>
              <Controller
                name='auditTypeId'
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    select
                    fullWidth
                    label={t('auditModule.templates.type')}
                    error={!!errors.auditTypeId}
                    helperText={errors.auditTypeId?.message}
                    InputProps={{
                      endAdornment: loadingTypes ? <CircularProgress size={20} color="inherit" /> : null
                    }}
                  >
                    <MenuItem value={0} disabled>Select Type</MenuItem>
                    {auditTypes.map(type => (
                      <MenuItem key={type.id} value={type.id}>
                        {langValue === 'ar' ? type.nameAr : type.name}
                      </MenuItem>
                    ))}
                  </TextField>
                )}
              />
            </Grid>

            {/* Descriptions */}
            <Grid item xs={12}>
              <Controller
                name='description'
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    multiline
                    rows={2}
                    label="Description (EN)"
                  />
                )}
              />
            </Grid>
            <Grid item xs={12}>
              <Controller
                name='descriptionAr'
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    multiline
                    rows={2}
                    label="Description (AR)"
                    dir='rtl'
                  />
                )}
              />
            </Grid>
          </Grid>

          <Box sx={{ mt: 8 }}>
            <Divider />
            <CardActions sx={{ justifyContent: 'end', pt: 3, px: 0 }}>
              <Button
                variant='outlined'
                color='secondary'
                onClick={handleClose}
                startIcon={<X size={18} />}
                sx={{ borderRadius: '8px' }}
              >
                {t('auditModule.common.cancel')}
              </Button>
              <Button
                type='submit'
                variant='contained'
                disabled={isSubmitting}
                startIcon={isSubmitting ? <CircularProgress size={18} /> : <Save size={18} />}
                sx={{ borderRadius: '8px', px: 4 }}
              >
                {isSubmitting ? t('auditModule.common.saving') : t('auditModule.common.save')}
              </Button>
            </CardActions>
          </Box>
        </form>
      </DialogContent>
      {ToastElement}
    </Dialog>
  )
}

export default AuditTemplateForm
