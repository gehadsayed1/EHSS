'use client'

import { useEffect, useState } from 'react'

import {
  Autocomplete,
  Box,
  Button,
  CardActions,
  CircularProgress,
  Dialog,
  DialogContent,
  DialogTitle,
  Divider,
  FormControlLabel,
  IconButton,
  Paper,
  Switch,
  TextField,
  Tooltip,
  Typography
} from '@mui/material'
import Grid from '@mui/material/GridLegacy'
import { Controller, useFieldArray, useForm } from 'react-hook-form'
import { Plus, Save, Trash2, X, FileText } from 'lucide-react'
import { useParams } from 'next/navigation'

import { useAuditTranslations } from '@/hooks/useAuditTranslations'
import {
  createAuditTemplate,
  getAuditFindingsPaged,
  getAuditTemplateById,
  getAuditTypes,
  updateAuditTemplate
} from '@/services/operations-safety-services/audits'
import type {
  AuditFindingItemModel,
  AuditFindingLookupItem,
  AuditTemplateListItemDTO,
  AuditType
} from '@/services/operations-safety-services/audits/types'
import { useToast } from '../useToast'

type Props = {
  open: boolean
  setOpen: (open: boolean) => void
  mode?: 'add' | 'edit'
  initialData?: AuditTemplateListItemDTO | null
  onSuccess?: () => void
}

type TemplateFormValues = {
  name: string
  nameAr: string
  description: string
  descriptionAr: string
  auditTypeId: number | null
  isActive: boolean
  findings: AuditFindingItemModel[]
}

const DEFAULT_VALUES: TemplateFormValues = {
  name: '',
  nameAr: '',
  description: '',
  descriptionAr: '',
  auditTypeId: null,
  isActive: true,
  findings: []
}

const normalizeFinding = (
  finding?: Partial<AuditFindingLookupItem> | Partial<AuditFindingItemModel>
): AuditFindingItemModel => ({
  id: finding?.id || undefined,
  finding: finding?.finding || '',
  findingAr: finding?.findingAr || '',
  recommendation: finding?.recommendation || '',
  recommendationAr: finding?.recommendationAr || ''
})

const AuditTemplateForm = ({ open, setOpen, mode = 'add', initialData, onSuccess }: Props) => {
  const isEdit = mode === 'edit'
  const t = useAuditTranslations()
  const { lang } = useParams()
  const langValue = Array.isArray(lang) ? lang[0] : lang
  const isAr = langValue === 'ar'
  const { showToast, ToastElement } = useToast()

  const [auditTypes, setAuditTypes] = useState<AuditType[]>([])
  const [findingsOptions, setFindingsOptions] = useState<AuditFindingLookupItem[]>([])
  const [loadingTypes, setLoadingTypes] = useState(false)
  const [loadingFindings, setLoadingFindings] = useState(false)
  const [loadingTemplate, setLoadingTemplate] = useState(false)
  const [selectedFindingOption, setSelectedFindingOption] = useState<AuditFindingLookupItem | null>(null)

  const common = t?.common || {}
  const templatesT = t?.templates || {}

  const {
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting }
  } = useForm<TemplateFormValues>({
    defaultValues: DEFAULT_VALUES
  })

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'findings',
    keyName: 'fieldKey'
  })

  useEffect(() => {
    if (!open) return

    const loadLookups = async () => {
      setLoadingTypes(true)
      setLoadingFindings(true)

      try {
        const [typesRes, findingsRes] = await Promise.all([
          getAuditTypes(),
          getAuditFindingsPaged({ Page: 1, PageSize: 200 })
        ])

        setAuditTypes(typesRes || [])
        setFindingsOptions(findingsRes?.items || [])
      } catch (error) {
        showToast(isAr ? 'فشل في تحميل بيانات التدقيق' : 'Failed to load audit metadata', 'error')
      } finally {
        setLoadingTypes(false)
        setLoadingFindings(false)
      }
    }

    loadLookups()
  }, [open, showToast, isAr])

  useEffect(() => {
    if (!open) return

    const syncForm = async () => {
      if (!isEdit || !initialData) {
        reset(DEFAULT_VALUES)
        setSelectedFindingOption(null)

        return
      }

      setLoadingTemplate(true)

      try {
        const details = await getAuditTemplateById(initialData.id)

        reset({
          name: details.name || '',
          nameAr: details.nameAr || '',
          description: details.description || '',
          descriptionAr: details.descriptionAr || '',
          auditTypeId: details.auditTypeId || null,
          isActive: details.isActive ?? true,
          findings: (details.findings || []).map(item => normalizeFinding(item))
        })
      } catch (error) {
        reset({
          name: initialData.name || '',
          nameAr: initialData.nameAr || '',
          description: initialData.description || '',
          descriptionAr: initialData.descriptionAr || '',
          auditTypeId: initialData.auditTypeId || null,
          isActive: initialData.isActive ?? true,
          findings: []
        })
        showToast(isAr ? 'تعذر تحميل تفاصيل النموذج' : 'Failed to load template details', 'error')
      } finally {
        setLoadingTemplate(false)
      }
    }

    syncForm()
  }, [open, isEdit, initialData, reset, showToast, isAr])

  const handleClose = () => {
    if (!isSubmitting) {
      setOpen(false)
      setSelectedFindingOption(null)
    }
  }

  const handleAddSelectedFinding = () => {
    if (!selectedFindingOption) {
      showToast(isAr ? 'اختر ملاحظة أولاً' : 'Select a finding first', 'warning')

      return
    }

    append(normalizeFinding(selectedFindingOption))
    setSelectedFindingOption(null)
  }

  const handleAddBlankFinding = () => {
    append(normalizeFinding())
  }

  const handlePendingPlus = (target: 'type' | 'finding') => {
    showToast(
      target === 'type'
        ? isAr
          ? 'زر إضافة النوع جاهز، وبانتظار API الإنشاء.'
          : 'Add type action is ready and waiting for the create API.'
        : isAr
          ? 'زر إضافة الملاحظة جاهز، وبانتظار API الإنشاء.'
          : 'Add finding action is ready and waiting for the create API.',
      'info'
    )
  }

  const onSubmit = async (data: TemplateFormValues) => {
    const trimmedFindings = data.findings.map(item => ({
      id: item.id || undefined,
      finding: item.finding.trim(),
      findingAr: item.findingAr?.trim() || '',
      recommendation: item.recommendation.trim(),
      recommendationAr: item.recommendationAr?.trim() || ''
    }))

    if (!data.auditTypeId) {
      setError('auditTypeId', {
        type: 'required',
        message: isAr ? 'نوع التدقيق مطلوب' : 'Audit type is required'
      })

      return
    }

    if (!trimmedFindings.length) {
      showToast(isAr ? 'أضف ملاحظة واحدة على الأقل' : 'Add at least one finding', 'warning')

      return
    }

    const invalidFindingIndex = trimmedFindings.findIndex(
      item => !item.finding || !item.findingAr || !item.recommendation || !item.recommendationAr
    )

    if (invalidFindingIndex >= 0) {
      showToast(
        isAr ? `أكمل بيانات الملاحظة رقم ${invalidFindingIndex + 1}` : `Complete finding #${invalidFindingIndex + 1}`,
        'warning'
      )

      return
    }

    const payload = {
      name: data.name.trim(),
      nameAr: data.nameAr.trim(),
      description: data.description.trim(),
      descriptionAr: data.descriptionAr.trim(),
      auditTypeId: data.auditTypeId,
      findings: trimmedFindings
    }

    try {
      if (isEdit && initialData) {
        await updateAuditTemplate(initialData.id, {
          ...payload,
          id: initialData.id,
          isActive: data.isActive
        })
        showToast(
          common.updateSuccess || (isAr ? 'تم تحديث النموذج بنجاح' : 'Template updated successfully'),
          'success'
        )
      } else {
        await createAuditTemplate(payload)
        showToast(
          common.createSuccess || (isAr ? 'تم إنشاء النموذج بنجاح' : 'Template created successfully'),
          'success'
        )
      }

      onSuccess?.()
      handleClose()
    } catch (error: any) {
      const message = error?.response?.data?.errors
        ? Object.values(error.response.data.errors).flat().join(' | ')
        : error?.response?.data?.message || error?.response?.data?.title || error?.message

      showToast(message || common.saveFailed || (isAr ? 'فشل في حفظ النموذج' : 'Failed to save template'), 'error')
    }
  }

  return (
    <Dialog
      fullWidth
      open={open}
      onClose={handleClose}
      maxWidth='lg'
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
        <Box sx={{ flex: 1 }}>
          <Box sx={{ fontWeight: 700, fontSize: '1.25rem' }}>
            {isEdit
              ? templatesT.editTitle || (isAr ? 'تعديل نموذج التدقيق' : 'Edit Audit Template')
              : templatesT['add-new'] || (isAr ? 'إضافة نموذج جديد' : 'Add New Template')}
          </Box>
          <Box sx={{ fontSize: '0.875rem', color: 'text.secondary' }}>
            {isEdit
              ? isAr
                ? 'تحديث بيانات النموذج والملاحظات المرتبطة به'
                : 'Update the template details and linked findings'
              : isAr
                ? 'إنشاء نموذج تدقيق جديد مع ملاحظاته'
                : 'Create a new audit template with its findings'}
          </Box>
        </Box>
        <IconButton onClick={handleClose} disabled={isSubmitting}>
          <X size={18} />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ p: 4, pt: 0 }}>
        <form onSubmit={handleSubmit(onSubmit)}>
          <Grid container spacing={4} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <Controller
                name='isActive'
                control={control}
                render={({ field }) => (
                  <FormControlLabel
                    control={<Switch checked={field.value} onChange={e => field.onChange(e.target.checked)} />}
                    label={templatesT.status || (isAr ? 'الحالة' : 'Status')}
                  />
                )}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <Controller
                name='name'
                control={control}
                rules={{ required: isAr ? 'الاسم الإنجليزي مطلوب' : 'English name is required' }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label={isAr ? 'الاسم (EN)' : 'Name (EN)'}
                    error={!!errors.name}
                    helperText={errors.name?.message}
                  />
                )}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <Controller
                name='nameAr'
                control={control}
                rules={{ required: isAr ? 'الاسم العربي مطلوب' : 'Arabic name is required' }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label={isAr ? 'الاسم (AR)' : 'Name (AR)'}
                    dir='rtl'
                    error={!!errors.nameAr}
                    helperText={errors.nameAr?.message}
                  />
                )}
              />
            </Grid>

            <Grid item xs={12}>
              <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-start' }}>
                <Controller
                  name='auditTypeId'
                  control={control}
                  rules={{ required: isAr ? 'نوع التدقيق مطلوب' : 'Audit type is required' }}
                  render={({ field }) => (
                    <Autocomplete
                      sx={{ flex: 1 }}
                      options={auditTypes}
                      loading={loadingTypes}
                      value={auditTypes.find(type => type.id === field.value) || null}
                      onChange={(_, value) => field.onChange(value?.id ?? null)}
                      getOptionLabel={option => (isAr ? option.nameAr || option.name : option.name)}
                      isOptionEqualToValue={(option, value) => option.id === value.id}
                      renderInput={params => (
                        <TextField
                          {...params}
                          label={templatesT.type || (isAr ? 'نوع التدقيق' : 'Audit Type')}
                          error={!!errors.auditTypeId}
                          helperText={errors.auditTypeId?.message}
                          InputProps={{
                            ...params.InputProps,
                            endAdornment: (
                              <>
                                {loadingTypes ? <CircularProgress color='inherit' size={20} /> : null}
                                {params.InputProps.endAdornment}
                              </>
                            )
                          }}
                        />
                      )}
                    />
                  )}
                />

                <Tooltip title={isAr ? 'إضافة نوع جديد' : 'Add new type'}>
                  <span>
                    <IconButton color='primary' onClick={() => handlePendingPlus('type')} sx={{ mt: 1 }}>
                      <Plus size={18} />
                    </IconButton>
                  </span>
                </Tooltip>
              </Box>
            </Grid>

            <Grid item xs={12} md={6}>
              <Controller
                name='description'
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    multiline
                    minRows={3}
                    label={isAr ? 'الوصف (EN)' : 'Description (EN)'}
                  />
                )}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <Controller
                name='descriptionAr'
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    multiline
                    minRows={3}
                    label={isAr ? 'الوصف (AR)' : 'Description (AR)'}
                    dir='rtl'
                  />
                )}
              />
            </Grid>

            <Grid item xs={12}>
              <Divider />
            </Grid>

            <Grid item xs={12}>
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  gap: 2,
                  flexWrap: 'wrap',
                  alignItems: 'center'
                }}
              >
                <Box>
                  <Typography variant='h6' fontWeight={700}>
                    {isAr ? 'الملاحظات' : 'Findings'}
                  </Typography>
                  <Typography variant='body2' color='text.secondary'>
                    {isAr
                      ? 'اختر ملاحظات جاهزة أو أضف ملاحظات جديدة داخل النموذج'
                      : 'Search existing findings or add new findings directly in the template'}
                  </Typography>
                </Box>
                <Button variant='outlined' startIcon={<Plus size={16} />} onClick={handleAddBlankFinding}>
                  {isAr ? 'إضافة ملاحظة فارغة' : 'Add Blank Finding'}
                </Button>
              </Box>
            </Grid>

            <Grid item xs={12}>
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'flex-start' }}>
                <Autocomplete
                  sx={{ flex: 1, minWidth: 260 }}
                  options={findingsOptions}
                  loading={loadingFindings}
                  value={selectedFindingOption}
                  onChange={(_, value) => setSelectedFindingOption(value)}
                  getOptionLabel={option => (isAr ? option.findingAr || option.finding : option.finding)}
                  isOptionEqualToValue={(option, value) => option.id === value.id}
                  renderOption={(props, option) => {
                    const { key, ...rest } = props

                    return (
                      <li key={option.id || key} {...rest}>
                        <Box>
                          <Typography variant='body2' fontWeight={600}>
                            {isAr ? option.findingAr || option.finding : option.finding}
                          </Typography>
                          <Typography variant='caption' color='text.secondary'>
                            {isAr ? option.recommendationAr || option.recommendation : option.recommendation}
                          </Typography>
                        </Box>
                      </li>
                    )
                  }}
                  renderInput={params => (
                    <TextField
                      {...params}
                      label={isAr ? 'ابحث عن ملاحظة' : 'Search Findings'}
                      InputProps={{
                        ...params.InputProps,
                        endAdornment: (
                          <>
                            {loadingFindings ? <CircularProgress color='inherit' size={20} /> : null}
                            {params.InputProps.endAdornment}
                          </>
                        )
                      }}
                    />
                  )}
                />

                <Tooltip title={isAr ? 'إضافة ملاحظة جديدة' : 'Add new finding'}>
                  <span>
                    <IconButton color='primary' onClick={() => handlePendingPlus('finding')} sx={{ mt: 1 }}>
                      <Plus size={18} />
                    </IconButton>
                  </span>
                </Tooltip>

                <Button variant='contained' onClick={handleAddSelectedFinding} sx={{ mt: 1 }}>
                  {isAr ? 'إضافة المحدد' : 'Add Selected'}
                </Button>
              </Box>
            </Grid>

            {loadingTemplate ? (
              <Grid item xs={12}>
                <Box sx={{ py: 6, display: 'flex', justifyContent: 'center' }}>
                  <CircularProgress />
                </Box>
              </Grid>
            ) : fields.length === 0 ? (
              <Grid item xs={12}>
                <Paper variant='outlined' sx={{ p: 3, borderStyle: 'dashed' }}>
                  <Typography color='text.secondary'>
                    {isAr ? 'لا توجد ملاحظات مضافة بعد' : 'No findings added yet'}
                  </Typography>
                </Paper>
              </Grid>
            ) : (
              fields.map((fieldItem, index) => (
                <Grid item xs={12} key={fieldItem.fieldKey}>
                  <Paper variant='outlined' sx={{ p: 3 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                      <Typography fontWeight={700}>{isAr ? `ملاحظة ${index + 1}` : `Finding ${index + 1}`}</Typography>
                      <IconButton color='error' onClick={() => remove(index)}>
                        <Trash2 size={18} />
                      </IconButton>
                    </Box>

                    <Grid container spacing={2}>
                      <Grid item xs={12} md={6}>
                        <Controller
                          name={`findings.${index}.finding`}
                          control={control}
                          rules={{ required: isAr ? 'الوصف الإنجليزي مطلوب' : 'English finding is required' }}
                          render={({ field }) => (
                            <TextField
                              {...field}
                              fullWidth
                              label={isAr ? 'الملاحظة (EN)' : 'Finding (EN)'}
                              error={!!errors.findings?.[index]?.finding}
                              helperText={errors.findings?.[index]?.finding?.message}
                            />
                          )}
                        />
                      </Grid>

                      <Grid item xs={12} md={6}>
                        <Controller
                          name={`findings.${index}.findingAr`}
                          control={control}
                          rules={{ required: isAr ? 'الوصف العربي مطلوب' : 'Arabic finding is required' }}
                          render={({ field }) => (
                            <TextField
                              {...field}
                              fullWidth
                              dir='rtl'
                              label={isAr ? 'الملاحظة (AR)' : 'Finding (AR)'}
                              error={!!errors.findings?.[index]?.findingAr}
                              helperText={errors.findings?.[index]?.findingAr?.message}
                            />
                          )}
                        />
                      </Grid>

                      <Grid item xs={12} md={6}>
                        <Controller
                          name={`findings.${index}.recommendation`}
                          control={control}
                          rules={{
                            required: isAr ? 'التوصية الإنجليزية مطلوبة' : 'English recommendation is required'
                          }}
                          render={({ field }) => (
                            <TextField
                              {...field}
                              fullWidth
                              multiline
                              minRows={2}
                              label={isAr ? 'التوصية (EN)' : 'Recommendation (EN)'}
                              error={!!errors.findings?.[index]?.recommendation}
                              helperText={errors.findings?.[index]?.recommendation?.message}
                            />
                          )}
                        />
                      </Grid>

                      <Grid item xs={12} md={6}>
                        <Controller
                          name={`findings.${index}.recommendationAr`}
                          control={control}
                          rules={{ required: isAr ? 'التوصية العربية مطلوبة' : 'Arabic recommendation is required' }}
                          render={({ field }) => (
                            <TextField
                              {...field}
                              fullWidth
                              dir='rtl'
                              multiline
                              minRows={2}
                              label={isAr ? 'التوصية (AR)' : 'Recommendation (AR)'}
                              error={!!errors.findings?.[index]?.recommendationAr}
                              helperText={errors.findings?.[index]?.recommendationAr?.message}
                            />
                          )}
                        />
                      </Grid>
                    </Grid>
                  </Paper>
                </Grid>
              ))
            )}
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
                {common.cancel || (isAr ? 'إلغاء' : 'Cancel')}
              </Button>
              <Button
                type='submit'
                variant='contained'
                disabled={isSubmitting || loadingTemplate}
                startIcon={isSubmitting ? <CircularProgress size={18} /> : <Save size={18} />}
                sx={{ borderRadius: '8px', px: 4 }}
              >
                {isSubmitting
                  ? common.saving || (isAr ? 'جارٍ الحفظ...' : 'Saving...')
                  : common.save || (isAr ? 'حفظ' : 'Save')}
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
