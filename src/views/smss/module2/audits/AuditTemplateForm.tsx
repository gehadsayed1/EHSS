'use client'

import { useEffect, useState } from 'react'

import {
  Autocomplete,
  Box,
  Button,
  CardActions,
  Chip,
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
  Typography,
  alpha,
  useTheme
} from '@mui/material'
import Grid from '@mui/material/GridLegacy'
import { Controller, useFieldArray, useForm } from 'react-hook-form'
import { Plus, Save, Trash2, X, FileText, ClipboardList, Wrench, ArrowLeft, ArrowRight } from 'lucide-react'
import { useParams } from 'next/navigation'

import BilingualField from '@/components/form/BilingualField'
import { useDictionary } from '@/contexts/DictionaryContext'
import { useAuditTranslations } from '@/hooks/useAuditTranslations'
import {
  createAuditTemplate,
  getAuditTemplateById,
  getAuditTemplatesAll,
  getAuditTypes,
  getTemplateFindingsLibrary,
  updateAuditTemplate
} from '@/services/operations-safety-services/audits'
import type {
  TemplateFindingItemModel,
  TemplateFindingLookupItem,
  AuditTemplateListItemDTO,
  AuditType
} from '@/services/operations-safety-services/audits/types'
import { useToast } from '../useToast'
import AuditTypeForm from './settings/AuditTypeForm'
import {
  findAuditTypeByCategory,
  getCategoryMeta,
  inferAuditCategory,
  type AuditCategory
} from './utils/auditTypeCategory'

const ENGLISH_TEXT_REGEX = /^[A-Za-z0-9\s.,'()\-&/:?]+$/
const ARABIC_TEXT_REGEX = /^[\u0600-\u06FF0-9\s.,،'()\-&/:؟]+$/

const fieldSx = {
  '& .MuiOutlinedInput-root': {
    borderRadius: '12px'
  }
}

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
  findings: TemplateFindingItemModel[]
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

const normalizeTemplateFinding = (
  finding?: Partial<TemplateFindingLookupItem> | Partial<TemplateFindingItemModel>
): TemplateFindingItemModel => ({
  id: finding?.id || undefined,
  finding: finding?.finding || '',
  findingAr: finding?.findingAr || '',
  recommendation: finding?.recommendation || '',
  recommendationAr: finding?.recommendationAr || ''
})

const AuditTemplateForm = ({ open, setOpen, mode = 'add', initialData, onSuccess }: Props) => {
  const isEdit = mode === 'edit'
  const theme = useTheme()
  const t = useAuditTranslations()
  const dictionary = useDictionary()
  const { lang } = useParams()
  const langValue = Array.isArray(lang) ? lang[0] : lang
  const isAr = langValue === 'ar'
  const { showToast, ToastElement } = useToast()

  const settingsT = (t as { settings?: { types?: Record<string, unknown> } })?.settings?.types || {}
  const validationT =
    (settingsT.validation as Record<string, string> | undefined) ||
    ((dictionary as { training?: { programs?: { validation?: Record<string, string> } } })?.training?.programs
      ?.validation as Record<string, string> | undefined) ||
    {}

  const [auditTypes, setAuditTypes] = useState<AuditType[]>([])
  const [existingTemplates, setExistingTemplates] = useState<AuditTemplateListItemDTO[]>([])
  const [predefinedLibrary, setPredefinedLibrary] = useState<TemplateFindingLookupItem[]>([])
  const [loadingTypes, setLoadingTypes] = useState(false)
  const [loadingLibrary, setLoadingLibrary] = useState(false)
  const [loadingTemplatesList, setLoadingTemplatesList] = useState(false)
  const [loadingTemplate, setLoadingTemplate] = useState(false)
  const [selectedLibraryItem, setSelectedLibraryItem] = useState<TemplateFindingLookupItem | null>(null)
  const [copyFromTemplate, setCopyFromTemplate] = useState<AuditTemplateListItemDTO | null>(null)
  const [openAuditTypeForm, setOpenAuditTypeForm] = useState(false)

  const common = t?.common || {}
  const templatesT = (t?.templates || {}) as Record<string, unknown>
  const categoryT = (templatesT.category as Record<string, string>) || {}
  const tf = (templatesT.templateFindings as Record<string, string>) || {}

  const [addStep, setAddStep] = useState<'category' | 'details'>('category')
  const [selectedCategory, setSelectedCategory] = useState<AuditCategory | null>(null)

  const {
    control,
    handleSubmit,
    reset,
    setValue,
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

    if (isEdit) {
      setAddStep('details')
      setSelectedCategory(null)
    } else {
      setAddStep('category')
      setSelectedCategory(null)
    }
  }, [open, isEdit])

  useEffect(() => {
    if (!open) return

    const loadLookups = async () => {
      setLoadingTypes(true)
      setLoadingLibrary(true)
      setLoadingTemplatesList(true)

      try {
        const [typesRes, templatesRes, library] = await Promise.all([
          getAuditTypes(),
          getAuditTemplatesAll(),
          getTemplateFindingsLibrary()
        ])

        setAuditTypes(typesRes || [])
        setExistingTemplates(templatesRes || [])
        setPredefinedLibrary(library)
      } catch (error) {
        showToast(isAr ? 'فشل في تحميل بيانات التدقيق' : 'Failed to load audit metadata', 'error')
      } finally {
        setLoadingTypes(false)
        setLoadingLibrary(false)
        setLoadingTemplatesList(false)
      }
    }

    loadLookups()
  }, [open, showToast, isAr])

  useEffect(() => {
    if (!open) return

    const syncForm = async () => {
      if (!isEdit || !initialData) {
        reset(DEFAULT_VALUES)
        setSelectedLibraryItem(null)
        setCopyFromTemplate(null)

        return
      }

      setLoadingTemplate(true)

      try {
        const details = await getAuditTemplateById(initialData.id)

        reset({
          name: details.name || '',
          nameAr: details.nameAr || '',
          description: details.description ?? '',
          descriptionAr: details.descriptionAr ?? '',
          auditTypeId: details.auditTypeId || null,
          isActive: details.isActive ?? true,
          findings: (details.findings || []).map(item => normalizeTemplateFinding(item))
        })
      } catch (error) {
        reset({
          name: initialData.name || '',
          nameAr: initialData.nameAr || '',
          description: initialData.description ?? '',
          descriptionAr: initialData.descriptionAr ?? '',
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
      setSelectedLibraryItem(null)
      setCopyFromTemplate(null)
      setAddStep('category')
      setSelectedCategory(null)
    }
  }

  const handlePickCategory = (category: AuditCategory) => {
    const matched = findAuditTypeByCategory(auditTypes, category)

    if (!matched) {
      showToast(
        categoryT.typeMissing ||
          (isAr
            ? 'لم يُعثر على نوع التدقيق. أضف نوعًا إداريًا أو فنيًا من إعدادات أنواع المراجعة.'
            : 'Audit type not found. Add Administrative or Technical type in audit type settings.'),
        'warning'
      )

      return
    }

    setValue('auditTypeId', matched.id, { shouldValidate: true })
    setSelectedCategory(category)
    setAddStep('details')
  }

  const handleBackToCategory = () => {
    setAddStep('category')
    setSelectedCategory(null)
    setValue('auditTypeId', null)
    setCopyFromTemplate(null)
    reset(DEFAULT_VALUES)
  }

  const handleCopyFromTemplate = async (template: AuditTemplateListItemDTO | null) => {
    setCopyFromTemplate(template)

    if (!template) {
      reset(DEFAULT_VALUES)
      setSelectedLibraryItem(null)

      return
    }

    setLoadingTemplate(true)

    try {
      const source =
        template.findings && template.findings.length > 0 ? template : await getAuditTemplateById(template.id)

      reset({
        name: '',
        nameAr: '',
        description: source.description ?? '',
        descriptionAr: source.descriptionAr ?? '',
        auditTypeId: source.auditTypeId || null,
        isActive: true,
        findings: (source.findings || []).map(item => normalizeTemplateFinding(item))
      })
      setSelectedLibraryItem(null)
    } catch {
      showToast(isAr ? 'تعذر تحميل بيانات النموذج المحدد' : 'Failed to load selected template', 'error')
    } finally {
      setLoadingTemplate(false)
    }
  }

  const handleAddSelectedPredefined = () => {
    if (!selectedLibraryItem) {
      showToast(tf.selectFirst || (isAr ? 'اختر ملاحظة معرّفة أولاً' : 'Select a predefined finding first'), 'warning')

      return
    }

    append(normalizeTemplateFinding(selectedLibraryItem))
    setSelectedLibraryItem(null)
  }

  const handleAddBlankPredefined = () => {
    append(normalizeTemplateFinding())
  }

  const handleAuditTypeCreated = async (created?: AuditType) => {
    try {
      const types = await getAuditTypes()
      setAuditTypes(types || [])

      const typeId = created?.id ?? types?.[types.length - 1]?.id
      if (typeId) setValue('auditTypeId', typeId, { shouldValidate: true })

      showToast(
        isAr ? 'تم إضافة نوع التدقيق وتحديده في النموذج' : 'Audit type added and selected',
        'success'
      )
    } catch {
      showToast(isAr ? 'تم الحفظ لكن فشل تحديث القائمة' : 'Saved but failed to refresh types', 'warning')
    }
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
      showToast(tf.minOneRequired || (isAr ? 'أضف ملاحظة معرّفة واحدة على الأقل' : 'Add at least one predefined finding'), 'warning')

      return
    }

    const invalidFindingIndex = trimmedFindings.findIndex(
      item => !item.finding || !item.findingAr || !item.recommendation
    )

    if (invalidFindingIndex >= 0) {
      const completeMsg = (tf.completeItem || 'Complete predefined finding #{n}').replace(
        '{n}',
        String(invalidFindingIndex + 1)
      )
      showToast(completeMsg, 'warning')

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
              ? (templatesT.editTitle as string) || (isAr ? 'تعديل نموذج التدقيق' : 'Edit Audit Template')
              : (templatesT['add-new'] as string) || (isAr ? 'إضافة نموذج جديد' : 'Add New Template')}
          </Box>
          <Box sx={{ fontSize: '0.875rem', color: 'text.secondary' }}>
            {isEdit
              ? (templatesT.editSubtitle as string) ||
                (isAr ? 'تحديث النموذج ومكتبة الملاحظات المعرّفة مسبقًا' : 'Update template predefined findings')
              : addStep === 'category'
                ? categoryT.pickSubtitle ||
                  (isAr
                    ? 'اختر تدقيقًا إداريًا (إجراءات وسياسات) أو فنيًا (معدات وأنظمة)'
                    : 'Choose administrative (procedures) or technical (equipment) audit')
                : (templatesT.addSubtitle as string) ||
                  (isAr ? 'أكمل بيانات النموذج والملاحظات المعرّفة مسبقًا' : 'Complete template details and predefined findings')}
          </Box>
        </Box>
        <IconButton onClick={handleClose} disabled={isSubmitting}>
          <X size={18} />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ p: 4, pt: 0 }}>
        {!isEdit && addStep === 'category' ? (
          <Box sx={{ py: 2 }}>
            <Typography variant='h6' fontWeight={700} sx={{ mb: 1 }}>
              {categoryT.pickTitle || (isAr ? 'نوع نموذج المراجعة' : 'Template audit category')}
            </Typography>
            <Typography variant='body2' color='text.secondary' sx={{ mb: 3, maxWidth: 560 }}>
              {categoryT.pickSubtitle ||
                (isAr
                  ? 'ينشئ مدير السلامة نماذج مخصصة للتدقيق: إداري يركز على الإجراءات والسياسات، وفني يركز على المعدات والأنظمة.'
                  : 'Safety managers create audit templates: administrative focuses on procedures and policies; technical on equipment and systems.')}
            </Typography>
            <Grid container spacing={3}>
              {(['administrative', 'technical'] as AuditCategory[]).map(category => {
                const meta = getCategoryMeta(category, isAr)
                const isAdmin = category === 'administrative'

                return (
                  <Grid item xs={12} md={6} key={category}>
                    <Paper
                      elevation={0}
                      onClick={() => handlePickCategory(category)}
                      sx={{
                        p: 3,
                        cursor: 'pointer',
                        border: '2px solid',
                        borderColor: 'divider',
                        borderRadius: '16px',
                        height: '100%',
                        transition: 'all 0.2s',
                        '&:hover': {
                          borderColor: isAdmin ? 'info.main' : 'warning.main',
                          bgcolor: alpha(isAdmin ? theme.palette.info.main : theme.palette.warning.main, 0.06),
                          transform: 'translateY(-2px)',
                          boxShadow: `0 8px 24px ${alpha(theme.palette.common.black, 0.08)}`
                        }
                      }}
                    >
                      <Box
                        sx={{
                          width: 48,
                          height: 48,
                          borderRadius: '12px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          mb: 2,
                          bgcolor: alpha(isAdmin ? theme.palette.info.main : theme.palette.warning.main, 0.12),
                          color: isAdmin ? 'info.main' : 'warning.main'
                        }}
                      >
                        {isAdmin ? <ClipboardList size={26} /> : <Wrench size={26} />}
                      </Box>
                      <Typography variant='subtitle1' fontWeight={700} gutterBottom>
                        {meta.label}
                      </Typography>
                      <Typography variant='body2' color='text.secondary' sx={{ lineHeight: 1.6 }}>
                        {meta.description}
                      </Typography>
                    </Paper>
                  </Grid>
                )
              })}
            </Grid>
            {loadingTypes && (
              <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
                <CircularProgress size={28} />
              </Box>
            )}
          </Box>
        ) : (
        <form onSubmit={handleSubmit(onSubmit)}>
          <Grid container spacing={4} sx={{ mt: 1 }}>
            {!isEdit && selectedCategory && (
              <Grid item xs={12}>
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: 2,
                    p: 2,
                    borderRadius: '12px',
                    bgcolor: alpha(theme.palette.primary.main, 0.06),
                    border: '1px solid',
                    borderColor: alpha(theme.palette.primary.main, 0.2)
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Chip
                      icon={
                        selectedCategory === 'administrative' ? (
                          <ClipboardList size={14} />
                        ) : (
                          <Wrench size={14} />
                        )
                      }
                      label={getCategoryMeta(selectedCategory, isAr).label}
                      color={selectedCategory === 'administrative' ? 'info' : 'warning'}
                      variant='tonal'
                      sx={{ fontWeight: 700 }}
                    />
                  </Box>
                  <Button
                    size='small'
                    variant='outlined'
                    startIcon={isAr ? <ArrowRight size={16} /> : <ArrowLeft size={16} />}
                    onClick={handleBackToCategory}
                  >
                    {categoryT.changeType || (isAr ? 'تغيير النوع' : 'Change category')}
                  </Button>
                </Box>
              </Grid>
            )}

            {isEdit && (
              <Grid item xs={12}>
                <Controller
                  name='isActive'
                  control={control}
                  render={({ field }) => (
                    <FormControlLabel
                      control={<Switch checked={field.value} onChange={e => field.onChange(e.target.checked)} />}
                      label={(templatesT.status as string) || (isAr ? 'الحالة' : 'Status')}
                    />
                  )}
                />
              </Grid>
            )}

            {!isEdit && addStep === 'details' && (
              <Grid item xs={12}>
                <Autocomplete
                  fullWidth
                  options={existingTemplates.filter(
                    template =>
                      !selectedCategory || inferAuditCategory(template) === selectedCategory
                  )}
                  loading={loadingTemplatesList}
                  value={copyFromTemplate}
                  onChange={(_, value) => void handleCopyFromTemplate(value)}
                  getOptionLabel={option => (isAr ? option.nameAr || option.name : option.name)}
                  isOptionEqualToValue={(option, value) => option.id === value.id}
                  renderOption={(props, option) => {
                    const { key, ...rest } = props

                    return (
                      <li key={option.id || key} {...rest}>
                        <Box>
                          <Typography variant='body2' fontWeight={600}>
                            {isAr ? option.nameAr || option.name : option.name}
                          </Typography>
                          <Typography variant='caption' color='text.secondary'>
                            {isAr ? option.auditTypeNameAr || option.auditTypeName : option.auditTypeName}
                            {option.findings?.length
                              ? ` · ${option.findings.length} ${tf.countInTemplate || (isAr ? 'ملاحظات معرّفة' : 'predefined findings')}`
                              : ''}
                          </Typography>
                        </Box>
                      </li>
                    )
                  }}
                  renderInput={params => (
                    <TextField
                      {...params}
                      label={(templatesT.copyFromTemplate as string) || (isAr ? 'نسخ من نموذج موجود' : 'Copy from template')}
                      placeholder={
                        (templatesT.copyFromTemplateHint as string) ||
                        (isAr ? 'انسخ النوع والملاحظات المعرّفة' : 'Copy type and predefined findings')
                      }
                      InputProps={{
                        ...params.InputProps,
                        endAdornment: (
                          <>
                            {loadingTemplatesList ? <CircularProgress color='inherit' size={20} /> : null}
                            {params.InputProps.endAdornment}
                          </>
                        )
                      }}
                    />
                  )}
                />
              </Grid>
            )}

            <Grid item xs={12}>
              <BilingualField
                label={(templatesT.name as string) || (isAr ? 'اسم النموذج' : 'Template name')}
                enName='name'
                arName='nameAr'
                control={control}
                enError={errors.name?.message}
                arError={errors.nameAr?.message}
                enRules={{
                  required: validationT.nameRequired || (isAr ? 'الاسم الإنجليزي مطلوب' : 'English name is required'),
                  pattern: {
                    value: ENGLISH_TEXT_REGEX,
                    message: validationT.nameEnglishOnly || 'Use English letters and numbers only'
                  }
                }}
                arRules={{
                  required: validationT.nameArRequired || (isAr ? 'الاسم العربي مطلوب' : 'Arabic name is required'),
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

            {isEdit && (
              <Grid item xs={12}>
                <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-end' }}>
                  <Box sx={{ flex: 1 }}>
                    <Controller
                      name='auditTypeId'
                      control={control}
                      rules={{ required: isAr ? 'نوع التدقيق مطلوب' : 'Audit type is required' }}
                      render={({ field }) => (
                        <Autocomplete
                          fullWidth
                          options={auditTypes}
                          loading={loadingTypes}
                          value={auditTypes.find(type => type.id === field.value) || null}
                          onChange={(_, value) => field.onChange(value?.id ?? null)}
                          getOptionLabel={option => (isAr ? option.nameAr || option.name : option.name)}
                          isOptionEqualToValue={(option, value) => option.id === value.id}
                          renderInput={params => (
                            <TextField
                              {...params}
                              label={(templatesT.type as string) || (isAr ? 'نوع التدقيق' : 'Audit Type')}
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
                  </Box>
                  <Button
                    variant='outlined'
                    onClick={() => setOpenAuditTypeForm(true)}
                    startIcon={<i className='ri-add-line' />}
                    sx={{ flexShrink: 0 }}
                  >
                    {isAr ? 'إضافة' : 'Add'}
                  </Button>
                </Box>
              </Grid>
            )}

            <Grid item xs={12}>
              <BilingualField
                label={isAr ? 'الوصف' : 'Description'}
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
                    {tf.sectionTitle || (isAr ? 'ملاحظات معرّفة مسبقًا' : 'Predefined Findings')}
                  </Typography>
                  <Typography variant='body2' color='text.secondary'>
                    {tf.sectionSubtitle ||
                      (isAr
                        ? 'مخالفات وتوصيات قابلة لإعادة الاستخدام داخل النموذج'
                        : 'Reusable issues and recommendations inside this template')}
                  </Typography>
                </Box>
                <Button variant='outlined' startIcon={<Plus size={16} />} onClick={handleAddBlankPredefined}>
                  {tf.addBlank || (isAr ? 'إضافة ملاحظة معرّفة' : 'Add predefined finding')}
                </Button>
              </Box>
            </Grid>

            <Grid item xs={12}>
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'flex-end' }}>
                <Box sx={{ flex: 1, minWidth: 260 }}>
                  <Autocomplete
                    fullWidth
                    options={predefinedLibrary}
                    loading={loadingLibrary}
                    value={selectedLibraryItem}
                    onChange={(_, value) => setSelectedLibraryItem(value)}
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
                        label={tf.librarySearch || (isAr ? 'مكتبة الملاحظات المعرّفة' : 'Predefined findings library')}
                      placeholder={
                        predefinedLibrary.length === 0
                          ? tf.libraryEmpty ||
                            (isAr ? 'لا توجد ملاحظات في المكتبة' : 'Library empty — add a new predefined finding')
                          : tf.librarySearchPlaceholder ||
                            (isAr ? 'ابحث واختر ملاحظة معرّفة…' : 'Search predefined issues…')
                      }
                        InputProps={{
                          ...params.InputProps,
                          endAdornment: (
                            <>
                              {loadingLibrary ? <CircularProgress color='inherit' size={20} /> : null}
                              {params.InputProps.endAdornment}
                            </>
                          )
                        }}
                      />
                    )}
                  />
                </Box>
                <Button
                  variant='outlined'
                  onClick={handleAddBlankPredefined}
                  startIcon={<i className='ri-add-line' />}
                  sx={{ flexShrink: 0 }}
                >
                  {tf.addNewPredefined || (isAr ? 'إضافة' : 'Add')}
                </Button>
                <Button variant='contained' onClick={handleAddSelectedPredefined} sx={{ flexShrink: 0 }}>
                  {tf.addSelected || (isAr ? 'إضافة المحدد' : 'Add selected')}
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
                    {tf.empty || (isAr ? 'لا توجد ملاحظات معرّفة بعد' : 'No predefined findings yet')}
                  </Typography>
                </Paper>
              </Grid>
            ) : (
              fields.map((fieldItem, index) => (
                <Grid item xs={12} key={fieldItem.fieldKey}>
                  <Paper variant='outlined' sx={{ p: 3 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                      <Typography fontWeight={700}>
                        {tf.itemTitle || (isAr ? 'ملاحظة معرّفة' : 'Predefined finding')} {index + 1}
                      </Typography>
                      <IconButton color='error' onClick={() => remove(index)}>
                        <Trash2 size={18} />
                      </IconButton>
                    </Box>

                    <Grid container spacing={2}>
                      <Grid item xs={12}>
                        <BilingualField
                          label={tf.issueLabel || (isAr ? 'المخالفة' : 'Issue')}
                          enName={`findings.${index}.finding`}
                          arName={`findings.${index}.findingAr`}
                          control={control}
                          enError={errors.findings?.[index]?.finding?.message}
                          arError={errors.findings?.[index]?.findingAr?.message}
                          enRules={{
                            required:
                              validationT.nameRequired || (isAr ? 'الملاحظة بالإنجليزية مطلوبة' : 'English finding is required'),
                            pattern: {
                              value: ENGLISH_TEXT_REGEX,
                              message: validationT.nameEnglishOnly || 'Use English letters and numbers only'
                            }
                          }}
                          arRules={{
                            required:
                              validationT.nameArRequired || (isAr ? 'الملاحظة بالعربية مطلوبة' : 'Arabic finding is required'),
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

                      <Grid item xs={12}>
                        <BilingualField
                          label={tf.recommendationLabel || (isAr ? 'التوصية' : 'Recommendation')}
                          enName={`findings.${index}.recommendation`}
                          arName={`findings.${index}.recommendationAr`}
                          control={control}
                          enError={errors.findings?.[index]?.recommendation?.message}
                          arError={errors.findings?.[index]?.recommendationAr?.message}
                          enRules={{
                            required:
                              validationT.nameRequired ||
                              (isAr ? 'التوصية بالإنجليزية مطلوبة' : 'English recommendation is required'),
                            pattern: {
                              value: ENGLISH_TEXT_REGEX,
                              message: validationT.descriptionEnglishOnly || 'Use English letters and numbers only'
                            }
                          }}
                          arRules={{
                            required:
                              validationT.nameArRequired ||
                              (isAr ? 'التوصية بالعربية مطلوبة' : 'Arabic recommendation is required'),
                            pattern: {
                              value: ARABIC_TEXT_REGEX,
                              message: validationT.descriptionArabicOnly || 'Use Arabic letters and numbers only'
                            }
                          }}
                          multiline
                          rows={2}
                          defaultLang={isAr ? 'ar' : 'en'}
                          variant='outlined'
                          fieldSx={fieldSx}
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
        )}
      </DialogContent>
      {ToastElement}

      <AuditTypeForm
        open={openAuditTypeForm}
        setOpen={setOpenAuditTypeForm}
        mode='add'
        onSuccess={handleAuditTypeCreated}
      />
    </Dialog>
  )
}

export default AuditTemplateForm
