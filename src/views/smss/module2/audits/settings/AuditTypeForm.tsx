'use client'

import { useEffect, useMemo } from 'react'

import { useParams } from 'next/navigation'

import {
  Dialog,
  DialogContent,
  Grid,
  TextField,
  Button,
  Box,
  Divider,
  CardActions,
  Switch,
  FormControlLabel,
  Typography,
  alpha,
  useTheme
} from '@mui/material'
import { Controller, useForm } from 'react-hook-form'
import { valibotResolver } from '@hookform/resolvers/valibot'
import * as v from 'valibot'
import { Tag } from 'lucide-react'

import BilingualField from '@/components/form/BilingualField'
import { useAuditTranslations } from '@/hooks/useAuditTranslations'
import { useDictionary } from '@/contexts/DictionaryContext'
import { createAuditType, updateAuditType } from '@/services/operations-safety-services/audits'
import type { AuditType } from '@/services/operations-safety-services/audits/types'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

const ENGLISH_TEXT_REGEX = /^[A-Za-z0-9\s.,'()\-&/:]+$/
const ARABIC_TEXT_REGEX = /^[\u0600-\u06FF0-9\s.,،'()\-&/:]+$/

const buildAuditTypeSchema = (messages: Record<string, string>) =>
  v.object({
    id: v.optional(v.number()),
    name: v.pipe(
      v.string(),
      v.trim(),
      v.nonEmpty(messages.nameRequired || 'English name is required'),
      v.regex(ENGLISH_TEXT_REGEX, messages.nameEnglishOnly || 'Use English letters and numbers only')
    ),
    nameAr: v.pipe(
      v.string(),
      v.trim(),
      v.nonEmpty(messages.nameArRequired || 'Arabic name is required'),
      v.regex(ARABIC_TEXT_REGEX, messages.nameArabicOnly || 'Use Arabic letters and numbers only')
    ),
    description: v.pipe(
      v.string(),
      v.trim(),
      v.check(
        input => input === '' || ENGLISH_TEXT_REGEX.test(input),
        messages.descriptionEnglishOnly || 'Description must be in English only'
      )
    ),
    descriptionAr: v.pipe(
      v.string(),
      v.trim(),
      v.check(
        input => input === '' || ARABIC_TEXT_REGEX.test(input),
        messages.descriptionArabicOnly || 'Description must be in Arabic only'
      )
    ),
    displayOrder: v.pipe(v.number(), v.minValue(1, messages.displayOrderMin || 'Must be 1 or more')),
    isActive: v.boolean()
  })

export type AuditTypeSchemaType = v.InferOutput<ReturnType<typeof buildAuditTypeSchema>>

type Props = {
  open: boolean
  setOpen: (open: boolean) => void
  mode?: 'add' | 'edit'
  initialData?: AuditType
  onSuccess?: (created?: AuditType) => void
}

const fieldSx = {
  '& .MuiOutlinedInput-root': {
    borderRadius: '12px'
  }
}

const AuditTypeForm = ({ open, setOpen, mode = 'add', initialData, onSuccess }: Props) => {
  const isEdit = mode === 'edit'
  const isAdd = mode === 'add'
  const theme = useTheme()
  const t = useAuditTranslations()
  const dictionary = useDictionary()
  const shared = (dictionary['shared'] as unknown as Record<string, string>) || {}
  const settingsT = (t as { settings?: { types?: Record<string, unknown> } })?.settings?.types || {}
  const validationT =
    (settingsT.validation as Record<string, string> | undefined) ||
    ((dictionary as { training?: { programs?: { validation?: Record<string, string> } } })?.training?.programs
      ?.validation as Record<string, string> | undefined) ||
    {}

  const { lang } = useParams()
  const langValue = (Array.isArray(lang) ? lang[0] : lang) || 'en'
  const isAr = langValue === 'ar'

  const auditTypeSchema = useMemo(() => buildAuditTypeSchema(validationT), [validationT])

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting }
  } = useForm<AuditTypeSchemaType>({
    resolver: valibotResolver(auditTypeSchema),
    defaultValues: {
      name: '',
      nameAr: '',
      description: '',
      descriptionAr: '',
      displayOrder: 1,
      isActive: true
    }
  })

  useEffect(() => {
    if (!open) return

    if (isEdit && initialData) {
      reset({
        id: initialData.id,
        name: initialData.name || '',
        nameAr: initialData.nameAr || '',
        description: initialData.description || '',
        descriptionAr: initialData.descriptionAr || '',
        displayOrder: initialData.displayOrder || 1,
        isActive: initialData.isActive ?? true
      })
    } else if (isAdd) {
      reset({
        name: '',
        nameAr: '',
        description: '',
        descriptionAr: '',
        displayOrder: 1,
        isActive: true
      })
    }
  }, [open, isEdit, initialData, reset, isAdd])

  const handleClose = () => setOpen(false)

  const onSubmit = async (data: AuditTypeSchemaType) => {
    const payload = {
      ...data,
      name: data.name.trim(),
      nameAr: data.nameAr.trim(),
      description: data.description.trim(),
      descriptionAr: data.descriptionAr.trim()
    }

    try {
      if (isAdd) {
        const { isActive: _isActive, id: _id, ...addData } = payload
        const created = await createAuditType(addData)
        onSuccess?.(created)
      } else if (initialData?.id) {
        const updated = await updateAuditType(initialData.id, { ...payload, id: initialData.id })
        onSuccess?.(updated)
      }

      handleClose()
    } catch (error) {
      console.error('Audit type save error:', error)
    }
  }

  return (
    <Dialog
      fullWidth
      open={open}
      onClose={handleClose}
      maxWidth='md'
      scroll='body'
      PaperProps={{
        sx: {
          borderRadius: '14px',
          overflow: 'hidden',
          bgcolor: 'background.paper'
        }
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          p: 3,
          borderBottom: '1px solid',
          borderColor: 'divider'
        }}
      >
        <Box
          sx={{
            width: 36,
            height: 36,
            borderRadius: '10px',
            bgcolor: alpha(theme.palette.text.primary, 0.06),
            border: '1px solid',
            borderColor: 'divider',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'text.secondary'
          }}
        >
          <Tag size={18} />
        </Box>
        <Box>
          <Typography variant='h6' fontWeight={700} sx={{ fontSize: '1.125rem' }}>
            {isAdd
              ? (settingsT.addTitle as string) || (isAr ? 'إضافة نوع مراجعة' : 'Add Audit Type')
              : (settingsT.editTitle as string) || (isAr ? 'تعديل نوع مراجعة' : 'Edit Audit Type')}
          </Typography>
          {isEdit && initialData?.id != null && (
            <Typography variant='caption' color='text.secondary' fontFamily='monospace'>
              ID: {initialData.id}
            </Typography>
          )}
        </Box>
      </Box>

      <DialogContent sx={{ p: 3 }}>
        <form onSubmit={handleSubmit(onSubmit)}>
          <Grid container spacing={3}>
            {isEdit && (
              <Grid size={{ xs: 12 }}>
                <Controller
                  name='isActive'
                  control={control}
                  render={({ field }) => (
                    <FormControlLabel
                      label={(settingsT.isActive as string) || (isAr ? 'نشط' : 'Active')}
                      control={
                        <Switch
                          {...field}
                          checked={field.value}
                          onChange={e => field.onChange(e.target.checked)}
                        />
                      }
                    />
                  )}
                />
              </Grid>
            )}

            <Grid size={{ xs: 12 }}>
              <BilingualField
                label={(settingsT.name as string) || (isAr ? 'اسم نوع المراجعة' : 'Audit type name')}
                enName='name'
                arName='nameAr'
                control={control}
                enError={errors.name?.message}
                arError={errors.nameAr?.message}
                enRules={{
                  required: validationT.nameRequired || 'English name is required',
                  pattern: {
                    value: ENGLISH_TEXT_REGEX,
                    message: validationT.nameEnglishOnly || 'Use English letters and numbers only'
                  }
                }}
                arRules={{
                  required: validationT.nameArRequired || 'Arabic name is required',
                  pattern: {
                    value: ARABIC_TEXT_REGEX,
                    message: validationT.nameArabicOnly || 'Use Arabic letters and numbers only'
                  }
                }}
                defaultLang={isAr ? 'ar' : 'en'}
                variant='outlined'
                fieldSx={fieldSx}
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <BilingualField
                label={(settingsT.description as string) || (isAr ? 'الوصف' : 'Description')}
                enName='description'
                arName='descriptionAr'
                control={control}
                enError={errors.description?.message}
                arError={errors.descriptionAr?.message}
                enRules={{
                  pattern: {
                    value: ENGLISH_TEXT_REGEX,
                    message: validationT.descriptionEnglishOnly || 'Description must be in English only'
                  }
                }}
                arRules={{
                  pattern: {
                    value: ARABIC_TEXT_REGEX,
                    message: validationT.descriptionArabicOnly || 'Description must be in Arabic only'
                  }
                }}
                multiline
                rows={3}
                defaultLang={isAr ? 'ar' : 'en'}
                variant='outlined'
                fieldSx={fieldSx}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name='displayOrder'
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    type='number'
                    label={(settingsT.displayOrder as string) || (isAr ? 'ترتيب العرض' : 'Display Order')}
                    slotProps={{ htmlInput: { min: 1 } }}
                    error={!!errors.displayOrder}
                    helperText={errors.displayOrder?.message}
                    sx={fieldSx}
                    onChange={e => {
                      const val = Number(e.target.value)
                      field.onChange(e.target.value === '' ? '' : Math.max(1, val))
                    }}
                  />
                )}
              />
            </Grid>
          </Grid>

          <Box sx={{ mt: 4 }}>
            <Divider />
            <CardActions sx={{ justifyContent: 'flex-end', pt: 3, px: 0, gap: 2 }}>
              <Button type='button' variant='outlined' color='secondary' onClick={handleClose}>
                {shared.Cancel || (isAr ? 'إلغاء' : 'Cancel')}
              </Button>
              <PermissionGate permission={PERMISSIONS.AUDITS.TEMPLATES_MANAGE}>
                <Button type='submit' variant='contained' disabled={isSubmitting}>
                  {isSubmitting
                    ? shared.Saving || (isAr ? 'جاري الحفظ...' : 'Saving...')
                    : shared.Save || (isAr ? 'حفظ' : 'Save')}
                </Button>
              </PermissionGate>
            </CardActions>
          </Box>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default AuditTypeForm
