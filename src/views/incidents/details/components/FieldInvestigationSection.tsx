'use client'

import React, { useEffect, useState } from 'react'

import {
  Box,
  Typography,
  Grid,
  TextField,
  Button,
  IconButton,
  CircularProgress,
  Divider,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  Chip,
  OutlinedInput,
  Paper,
  Tooltip,
  Avatar,
  Card,
  CardContent,
  Fade,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from '@mui/material'
import { useForm, useFieldArray, Controller } from 'react-hook-form'
import { toast } from 'react-hot-toast'
import * as v from 'valibot'
import { valibotResolver } from '@hookform/resolvers/valibot'

import { useDictionary } from '@/contexts/DictionaryContext'
import FileUploader from '@/components/ssmsComponents/FileUploader'
import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'
import UserPicker from '@/components/ssmsComponents/UserPicker'
import {
  saveFieldInvestigation,
  uploadInvestigationAttachments,
  getInvestigationById,
  deleteInvestigationAttachment
} from '@/services/incident/investigations'
import { getWitnesses } from '@/services/incident/witnesses'
import type { Witness } from '@/types/incidents/witness'
import type { FieldInvestigationPayload, NewWitness } from '@/types/incidents/investigation'
import { ARABIC_REGEX, ENGLISH_REGEX } from '@/utils/validation'
import { useAppPermission } from '@/hooks/usePermissions'

type Props = {
  taskId: string
  incidentId: string
  locale: string
  initialData?: any
  onSuccess?: () => void
}

type FormValues = {
  fieldVisitDate: Date | null
  fieldNotes: string
  fieldNotesAr: string
  siteSketch: File | string | null
  witnessIdsToReinterview: string[]
  newWitnesses: NewWitness[]
  attachments: File[]
  attachmentDescription: string
}

const getFieldInvestigationSchema = (dictionary: any, isArabic: boolean) => {
  const shared = (dictionary['shared'] as any) || {}

  return v.object({
    fieldVisitDate: v.nullable(v.date(isArabic ? 'التاريخ مطلوب' : 'Field date is required')),
    fieldNotes: v.pipe(
      v.string(),
      v.nonEmpty(isArabic ? 'الملاحظات (EN) مطلوبة' : 'Field notes (English) are required'),
      v.regex(ENGLISH_REGEX, isArabic ? 'يجب الإكمال بالإنجليزية فقط' : 'Must be in English characters only')
    ),
    fieldNotesAr: v.pipe(
      v.string(),
      v.nonEmpty(isArabic ? 'الملاحظات مطلوبة' : 'Field notes (Arabic) are required'),
      v.regex(ARABIC_REGEX, isArabic ? 'يجب الإدخال بالعربية فقط' : 'Must be in Arabic characters only')
    ),
    siteSketch: v.any(),
    witnessIdsToReinterview: v.array(v.string()),
    newWitnesses: v.array(
      v.object({
        name: v.pipe(
          v.string(),
          v.nonEmpty(isArabic ? 'الاسم مطلوب' : 'Name is required')
        ),
        statement: v.pipe(
          v.string(),
          v.nonEmpty(isArabic ? 'الإفادة مطلوبة' : 'Statement is required')
        )
      })
    ),
    attachments: v.array(v.any())
  })
}

const SectionHeader = ({ icon, title, subtitle, color }: { icon: string, title: string, subtitle?: string, color: string, locale: string }) => (
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, mb: 3 }}>
    <Avatar
      variant='rounded'
      sx={{
        width: 38,
        height: 38,
        bgcolor: `${color}.lighterOpacity`,
        color: `${color}.main`,
        borderRadius: '8px'
      }}
    >
      <i className={`${icon} text-[20px]`} />
    </Avatar>
    <Box>
      <Typography variant='subtitle1' fontWeight={700} sx={{ color: 'text.primary', lineHeight: 1.2 }}>
        {title}
      </Typography>
      {subtitle && (
        <Typography variant='caption' color='text.disabled' sx={{ fontWeight: 500, display: 'block' }}>
          {subtitle}
        </Typography>
      )}
    </Box>
  </Box>
)

const FieldInvestigationSection = ({ taskId, incidentId, locale, initialData, onSuccess }: Props) => {
  const dictionary = useDictionary()
  const shared = (dictionary['shared'] as any) || {}
  const isArabic = locale === 'ar'
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)
  const [incidentWitnesses, setIncidentWitnesses] = useState<Witness[]>([])
  const [serverAttachments, setServerAttachments] = useState<any[]>([])
  const { hasPermission, hasAnyPermission } = useAppPermission()
  const canEdit = hasAnyPermission(['Investigations.Edit', 'Investigations.Field'])

  // Delete state
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [attachmentToDelete, setAttachmentToDelete] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm<FormValues>({
    resolver: valibotResolver(getFieldInvestigationSchema(dictionary, isArabic) as any),
    defaultValues: {
      fieldVisitDate: null,
      fieldNotes: '',
      fieldNotesAr: '',
      siteSketch: null,
      witnessIdsToReinterview: [],
      newWitnesses: [],
      attachments: [],
      attachmentDescription: ''
    }
  })

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'newWitnesses'
  })

  useEffect(() => {
    const loadData = async () => {
      setFetching(true)

      try {
        const witnessData = await getWitnesses(incidentId, 1, 100)

        setIncidentWitnesses(witnessData.items)

        const investigationData = await getInvestigationById(taskId)

        setServerAttachments(investigationData.attachments || [])

        const fieldData = investigationData.fieldInvestigation || initialData

        if (fieldData) {
          reset({
            fieldVisitDate: fieldData.fieldVisitDate ? new Date(fieldData.fieldVisitDate) : null,
            fieldNotes: fieldData.fieldNotes || '',
            fieldNotesAr: fieldData.fieldNotesAr || '',
            siteSketch: fieldData.siteSketch || null,
            witnessIdsToReinterview:
              fieldData.witnessesToReinterview?.map((w: any) => w.id) || fieldData.witnessIdsToReinterview || [],
            newWitnesses: (fieldData.newWitnesses || []).map((w: any) => {
              if (typeof w === 'string' && w.includes(': ')) {
                const parts = w.split(': ')

                return { name: parts[0], statement: parts.slice(1).join(': ') }
              }

              return w
            }),
            attachments: [],
            attachmentDescription: ''
          })
        }
      } catch (error) {
        console.error('Failed to load field investigation data:', error)
      } finally {
        setFetching(false)
      }
    }

    loadData()
  }, [taskId, incidentId, initialData, reset])

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()

      reader.readAsDataURL(file)
      reader.onload = () => resolve(reader.result as string)
      reader.onerror = error => reject(error)
    })
  }

  const onSubmit = async (data: FormValues) => {
    setLoading(true)

    try {
      let sketchBase64 = typeof data.siteSketch === 'string' ? data.siteSketch : ''

      if (data.siteSketch instanceof File) {
        sketchBase64 = await fileToBase64(data.siteSketch)
      }

      const payload: FieldInvestigationPayload = {
        taskId,
        fieldVisitDate: data.fieldVisitDate ? data.fieldVisitDate.toISOString() : '',
        fieldNotes: data.fieldNotes,
        fieldNotesAr: data.fieldNotesAr || '',
        siteSketch: sketchBase64,
        witnessIdsToReinterview: data.witnessIdsToReinterview,
        newWitnesses: data.newWitnesses.map(w => `${w.name}: ${w.statement}`)
      }

      await saveFieldInvestigation(taskId, payload)

      if (data.attachments.length > 0) {
        await uploadInvestigationAttachments(taskId, data.attachments, data.attachmentDescription)
      }

      toast.success(shared.SavedSuccessfully || 'تم الحفظ بنجاح')

      reset({ ...data, attachments: [], attachmentDescription: '' })
      onSuccess?.()

      const investigationData = await getInvestigationById(taskId)

      setServerAttachments(investigationData.attachments || [])
    } catch (error: any) {
      console.error('Save failed:', error?.message || 'Unknown save error')
      toast.error(shared.ErrorSaving || 'خطأ أثناء الحفظ')
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteClick = (id: string) => {
    setAttachmentToDelete(id)
    setDeleteDialogOpen(true)
  }

  const handleConfirmDelete = async () => {
    if (!attachmentToDelete) return
    setDeleting(true)

    try {
      await deleteInvestigationAttachment(attachmentToDelete)
      toast.success(shared.DeletedSuccessfully || 'Deleted successfully')
      setDeleteDialogOpen(false)
      setAttachmentToDelete(null)

      const investigationData = await getInvestigationById(taskId)

      setServerAttachments(investigationData.attachments || [])
    } catch (error) {
      console.error('Delete failed:', error)
      toast.error(shared.DeleteError || 'Failed to delete')
    } finally {
      setDeleting(false)
    }
  }

  if (fetching) {
    return (
      <Box sx={{ p: 10, display: 'flex', justifyContent: 'center' }}>
        <CircularProgress />
      </Box>
    )
  }

  return (
    <Box component='form' onSubmit={handleSubmit(onSubmit)} sx={{ p: { xs: 4, sm: 8 } }}>
      {/* Header with Save Button */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 8, gap: 4, flexWrap: 'wrap' }}>
        <Box>
          <Typography variant='h5' fontWeight={800} sx={{ letterSpacing: '-0.5px', mb: 1 }}>
            {shared.FieldInvestigationActivities}
          </Typography>
          <Typography variant='body2' color='text.secondary' sx={{ maxWidth: 600 }}>
            {shared.FieldInvestigationDescription}
          </Typography>
        </Box>
        {canEdit && (
          <Button
            type='submit'
            variant='contained'
            size='large'
            disabled={loading}
            startIcon={loading ? <CircularProgress size={20} color='inherit' /> : <i className='ri-save-fill' />}
            sx={{
              px: 8,
              py: 2.5,
              borderRadius: '12px',
              boxShadow: theme => theme.shadows[4],
              fontWeight: 700
            }}
          >
            {shared.Save || shared.Update || 'Save'}
          </Button>
        )}
      </Box>

      <Grid container spacing={8}>
        {/* Section 1: Site Visit & Notes */}
        <Grid size={{ xs: 12 }}>
          <SectionHeader
            icon='ri-map-pin-user-line'
            title={shared.SiteVisitNotes}
            subtitle={shared.SiteVisitDescription}
            color='primary'
            locale={locale}
          />
          <Card
            variant='outlined'
            sx={{
              borderRadius: '20px',
              border: '1px solid',
              borderColor: 'divider',
              bgcolor: 'background.paper',
              boxShadow: theme => theme.shadows[1]
            }}
          >
            <CardContent sx={{ p: 6 }}>
              <Grid container spacing={6}>
                <Grid size={{ xs: 12 }}>
                  <Controller
                    name='fieldVisitDate'
                    control={control}
                    render={({ field }) => (
                      <AppReactDatepicker
                        selected={field.value}
                        onChange={field.onChange}
                        placeholderText='YYYY-MM-DD'
                        customInput={
                          <TextField
                            fullWidth
                            variant='filled'
                            label={shared.FieldVisitDate}
                            error={!!errors.fieldVisitDate}
                            disabled={!canEdit}
                            helperText={errors.fieldVisitDate?.message as string}
                            InputProps={{
                              startAdornment: (
                                <Box sx={{ mr: 2, color: 'text.secondary', display: 'flex' }}>
                                  <i className='ri-calendar-event-line text-[1.2rem]' />
                                </Box>
                              )
                            }}
                          />
                        }
                      />
                    )}
                  />
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <Controller
                    name='fieldNotes'
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        multiline
                        rows={3}
                        variant='filled'
                        label={shared.FieldNotesEN}
                        error={!!errors.fieldNotes}
                        disabled={!canEdit}
                        helperText={errors.fieldNotes?.message as string}
                      />
                    )}
                  />
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <Controller
                    name='fieldNotesAr'
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        multiline
                        rows={3}
                        variant='filled'
                        label={shared.FieldNotesAR}
                        error={!!errors.fieldNotesAr}
                        disabled={!canEdit}
                        helperText={errors.fieldNotesAr?.message as string}
                      />
                    )}
                  />
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <Divider sx={{ my: 2, borderStyle: 'dashed' }} />
                  <Typography variant='subtitle2' fontWeight={700} sx={{ mb: 3, mt: 2, display: 'flex', alignItems: 'center', gap: 2 }}>
                    <i className='ri-artboard-2-line color-primary' />
                    {shared.EngineeringSiteSketch}
                  </Typography>
                  <Grid container spacing={4} alignItems='center'>
                    <Grid size={{ xs: 12, md: initialData?.siteSketch ? 8 : 12 }}>
                      <Controller
                        name='siteSketch'
                        control={control}
                        render={({ field }) => (
                          <FileUploader
                            value={field.value as any}
                            onChange={field.onChange}
                            label={shared.UploadSiteSketch}
                            acceptType='image'
                            disabled={!canEdit}
                          />
                        )}
                      />
                    </Grid>
                    {typeof initialData?.siteSketch === 'string' && (
                      <Grid size={{ xs: 12, md: 4 }}>
                        <Box
                          sx={{
                            p: 2,
                            border: '1px solid',
                            borderColor: 'divider',
                            borderRadius: '12px',
                            bgcolor: 'action.hover',
                            textAlign: 'center'
                          }}
                        >
                          <Typography variant='caption' color='text.secondary' sx={{ display: 'block', mb: 2, fontWeight: 600 }}>
                            {shared.CurrentUploadedSketch}
                          </Typography>
                          <Box
                            component='img'
                            src={initialData.siteSketch}
                            alt='Site Sketch'
                            sx={{
                              maxWidth: '100%',
                              maxHeight: 180,
                              borderRadius: '8px',
                              objectFit: 'contain',
                              transition: 'transform 0.3s',
                              '&:hover': { transform: 'scale(1.05)' },
                              cursor: 'zoom-in'
                            }}
                            onClick={() => window.open(initialData.siteSketch, '_blank')}
                          />
                        </Box>
                      </Grid>
                    )}
                  </Grid>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        {/* Section 2: Witnesses */}
        <Grid size={{ xs: 12 }}>
          <SectionHeader
            icon='ri-parentheses-line'
            title={shared.WitnessReInterview}
            subtitle={shared.WitnessReInterviewDescription}
            color='warning'
            locale={locale}
          />
          <Card
            variant='outlined'
            sx={{
              borderRadius: '20px',
              border: '1px solid',
              borderColor: 'divider',
              overflow: 'visible'
            }}
          >
            <CardContent sx={{ p: 6 }}>
              <Grid container spacing={6}>
                <Grid size={{ xs: 12 }}>
                  <FormControl fullWidth variant='filled' error={!!errors.witnessIdsToReinterview}>
                    <InputLabel id='witness-select-label'>{shared.SelectWitnessesReInterview}</InputLabel>
                    <Controller
                      name='witnessIdsToReinterview'
                      control={control}
                      render={({ field }) => (
                        <Select
                          {...field}
                          labelId='witness-select-label'
                          multiple
                          disabled={!canEdit}
                          input={<OutlinedInput label={shared.SelectWitnessesReInterview as string} />}
                          renderValue={selected => (
                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                              {selected.map(value => {
                                const witness = incidentWitnesses.find(w => w.id === value)

                                return (
                                  <Chip
                                    key={value}
                                    label={witness?.name || value}
                                    size='small'
                                    color='primary'
                                    variant='outlined'
                                    sx={{ fontWeight: 600, borderRadius: '4px', bgcolor: 'primary.lighterOpacity' }}
                                  />
                                )
                              })}
                            </Box>
                          )}
                        >
                          {incidentWitnesses.map(w => (
                            <MenuItem key={w.id} value={w.id}>
                              {w.name}
                            </MenuItem>
                          ))}
                        </Select>
                      )}
                    />
                  </FormControl>
                </Grid>

                <Grid size={{ xs: 12 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 4 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <i className='ri-user-follow-line text-warning' />
                      <Typography variant='subtitle2' fontWeight={700}>
                        {shared.NewWitnessesObserved}
                      </Typography>
                    </Box>
                    <Button
                      size='small'
                      startIcon={<i className='ri-user-add-fill' />}
                      onClick={() => append({ name: '', statement: '' })}
                      variant='outlined'
                      color='warning'
                      sx={{ borderRadius: '8px', fontWeight: 600 }}
                    >
                      {shared.AddFieldWitness}
                    </Button>
                  </Box>

                  <Grid container spacing={4}>
                    {fields.map((field, index) => (
                      <Grid size={{ xs: 12 }} key={field.id}>
                        <Fade in={true}>
                          <Paper
                            sx={{
                              p: 5,
                              bgcolor: 'action.hover',
                              borderRadius: '16px',
                              position: 'relative',
                              border: '1px solid',
                              borderColor: 'divider',
                              transition: 'all 0.2s',
                              '&:hover': { borderColor: 'warning.main', bgcolor: 'action.selected' }
                            }}
                          >
                            <Tooltip title={shared.Delete || 'Delete'}>
                              <IconButton
                                size='small'
                                color='error'
                                onClick={() => remove(index)}
                                sx={{
                                  position: 'absolute',
                                  top: 12,
                                  right: 12,
                                  bgcolor: 'background.paper',
                                  boxShadow: 1,
                                  '&:hover': { bgcolor: 'error.lighter' }
                                }}
                              >
                                <i className='ri-delete-bin-7-line text-[16px]' />
                              </IconButton>
                            </Tooltip>
                            <Grid container spacing={4}>
                              <Grid size={{ xs: 12, md: 4 }}>
                                <Controller
                                  name={`newWitnesses.${index}.name`}
                                  control={control}
                                  render={({ field }) => (
                                    <UserPicker
                                      label={shared.WitnessName as string || 'Witness Name'}
                                      value={field.value}
                                      onChange={(val) => field.onChange(val)}
                                      disabled={!canEdit}
                                      error={!!errors.newWitnesses?.[index]?.name}
                                      helperText={errors.newWitnesses?.[index]?.name?.message as string}
                                      locale={locale}
                                    />
                                  )}
                                />
                              </Grid>
                              <Grid size={{ xs: 12, md: 8 }}>
                                <Controller
                                  name={`newWitnesses.${index}.statement`}
                                  control={control}
                                  render={({ field }) => (
                                    <TextField
                                      {...field}
                                      fullWidth
                                      variant='filled'
                                      label={shared.FieldStatement}
                                      placeholder={shared.StatementPlaceholder || '...'}
                                      disabled={!canEdit}
                                      error={!!errors.newWitnesses?.[index]?.statement}
                                    />
                                  )}
                                />
                              </Grid>
                            </Grid>
                          </Paper>
                        </Fade>
                      </Grid>
                    ))}
                  </Grid>

                  {fields.length === 0 && (
                    <Box sx={{ textAlign: 'center', py: 8, border: '2px dashed', borderColor: 'divider', borderRadius: '16px', bgcolor: 'action.hover' }}>
                      <Typography variant='body2' color='text.disabled'>
                         {shared.NoFieldWitnesses}
                      </Typography>
                    </Box>
                  )}
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        {/* Section 3: Attachments */}
        <Grid size={{ xs: 12 }}>
          <SectionHeader
            icon='ri-movie-line'
            title={shared.FieldAttachments}
            subtitle={shared.FieldAttachmentsDescription}
            color='info'
            locale={locale}
          />
          <Card
            variant='outlined'
            sx={{
              borderRadius: '20px',
              border: '1px solid',
              borderColor: 'divider'
            }}
          >
            <CardContent sx={{ p: 6 }}>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                <Controller
                  name='attachments'
                  control={control}
                  render={({ field }) => (
                    <FileUploader
                      multiple
                      value={field.value}
                      onChange={field.onChange}
                      label={shared.UploadFieldAttachments}
                      acceptType='all'
                      disabled={!canEdit}
                    />
                  )}
                />
                <Controller
                  name='attachmentDescription'
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      variant='filled'
                      size='small'
                      label={shared.AttachmentDescription || (isArabic ? 'وصف المرفقات' : 'Attachment Description')}
                      disabled={!canEdit}
                      placeholder={isArabic ? 'أدخل وصفاً اختيارياً لهذه المرفقات...' : 'Enter an optional description for these attachments...'}
                    />
                  )}
                />
              </Box>

              {serverAttachments.length > 0 && (
                <Box sx={{ mt: 8 }}>
                  <Typography variant='subtitle2' fontWeight={700} sx={{ mb: 4, display: 'flex', alignItems: 'center', gap: 2 }}>
                    <i className='ri-gallery-line text-info' />
                    {shared.AttachmentsGallery || (isArabic ? 'معرض المرفقات' : 'Attachments Gallery')}
                  </Typography>
                  <Grid container spacing={4}>
                    {serverAttachments.map((att, idx) => {
                      const fileUrlOrPath = att.url || att.filePath || att.fileUrl || ''
                      const fullUrl = fileUrlOrPath.startsWith('http')
                        ? fileUrlOrPath
                        : `${(process.env.NEXT_PUBLIC_API_URL || '').replace(/\/api$/, '')}${fileUrlOrPath}`

                      const isVideo = att.contentType?.includes('video') || att.fileName?.match(/\.(mp4|webm|ogg)$/i)

                      return (
                        <Grid size={{ xs: 6, sm: 4, md: 3, lg: 2.4 }} key={idx || att.id}>
                          <Paper
                            elevation={0}
                            sx={{
                              borderRadius: '12px',
                              overflow: 'hidden',
                              border: '1px solid',
                              borderColor: 'divider',
                              position: 'relative',
                              aspectRatio: '1/1',
                              transition: 'all 0.3s',
                              '&:hover': {
                                boxShadow: 3,
                                borderColor: 'info.main',
                                '& .overlay': { opacity: 1 },
                                '& .file-info': { transform: 'translateY(0)' }
                              }
                            }}
                          >
                            <Box
                              sx={{
                                position: 'absolute',
                                top: 8,
                                right: 8,
                                display: 'flex',
                                gap: 1,
                                zIndex: 10
                              }}
                            >
                              {canEdit && (
                                <Tooltip title={shared.Delete || 'Delete'}>
                                  <IconButton
                                    size='small'
                                    onClick={() => handleDeleteClick(att.id)}
                                    sx={{
                                      bgcolor: 'background.paper',
                                      color: 'error.main',
                                      width: 32,
                                      height: 32,
                                      '&:hover': { bgcolor: 'error.lighterOpacity' }
                                    }}
                                  >
                                    <i className='ri-delete-bin-line text-[16px]' />
                                  </IconButton>
                                </Tooltip>
                              )}
                            </Box>

                            {isVideo ? (
                              <Box sx={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: 'grey.900' }}>
                                <i className='ri-play-circle-fill' style={{ color: 'white', fontSize: 40, opacity: 0.8 }} />
                              </Box>
                            ) : (
                              <Box
                                component='img'
                                src={fullUrl}
                                alt={att.fileName}
                                sx={{ width: '100%', height: '100%', objectFit: 'cover' }}
                              />
                            )}

                            <Box
                              className='overlay'
                              sx={{
                                position: 'absolute',
                                top: 0,
                                left: 0,
                                right: 0,
                                bottom: 0,
                                bgcolor: 'rgba(0,0,0,0.4)',
                                backdropFilter: 'blur(2px)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                opacity: 0,
                                transition: 'opacity 0.3s'
                              }}
                            >
                              <Tooltip title={shared.ViewAttachment}>
                                <Avatar
                                  component='a'
                                  href={fullUrl}
                                  target='_blank'
                                  sx={{
                                    bgcolor: 'background.paper',
                                    color: 'info.main',
                                    cursor: 'pointer',
                                    boxShadow: 2,
                                    '&:hover': { bgcolor: 'info.lighter' }
                                  }}
                                >
                                  <i className='ri-fullscreen-line' />
                                </Avatar>
                              </Tooltip>
                            </Box>

                            <Box
                              className='file-info'
                              sx={{
                                position: 'absolute',
                                bottom: 0,
                                left: 0,
                                right: 0,
                                p: 2,
                                bgcolor: 'rgba(255,255,255,0.95)',
                                borderTop: '1px solid',
                                borderColor: 'divider',
                                transform: 'translateY(100%)',
                                transition: 'transform 0.3s'
                              }}
                            >
                              <Typography variant='caption' sx={{ fontWeight: 700, color: 'text.primary', display: 'block', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                                {att.fileName}
                              </Typography>
                              {att.description && (
                                <Typography variant='caption' sx={{ fontSize: '10px', color: 'text.secondary', display: 'block', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                                  {att.description}
                                </Typography>
                              )}
                            </Box>
                          </Paper>
                        </Grid>
                      )
                    })}
                  </Grid>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onClose={() => !deleting && setDeleteDialogOpen(false)} maxWidth='xs' fullWidth>
        <DialogTitle>{shared.ConfirmDelete || 'Confirm Delete'}</DialogTitle>
        <DialogContent>
          <Typography>
            {isArabic ? 'هل أنت متأكد من حذف هذا المرفق؟' : 'Are you sure you want to delete this attachment?'}
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 4 }}>
          <Button onClick={() => setDeleteDialogOpen(false)} disabled={deleting}>{shared.Cancel || 'Cancel'}</Button>
          <Button
            onClick={handleConfirmDelete}
            color='error'
            variant='contained'
            disabled={deleting}
            startIcon={deleting ? <CircularProgress size={18} color='inherit' /> : <i className='ri-delete-bin-line' />}
          >
            {deleting ? (shared.Deleting || 'Deleting...') : (shared.Delete || 'Delete')}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}

export default FieldInvestigationSection
