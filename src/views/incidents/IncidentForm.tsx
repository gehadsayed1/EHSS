'use client'

import { useState, useEffect } from 'react'

import { useParams, useRouter } from 'next/navigation'

import { Controller, useForm } from 'react-hook-form'
import { valibotResolver } from '@hookform/resolvers/valibot'
import { Button, TextField, MenuItem, Box, FormControlLabel, Switch, Autocomplete } from '@mui/material'
import Typography from '@mui/material/Typography'
import CircularProgress from '@mui/material/CircularProgress'
import * as v from 'valibot'
import { toast } from 'react-hot-toast'

import { useDictionary } from '@/contexts/DictionaryContext'
import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'
import { createIncident } from '@/services/incident'
import { getSites } from '@/services/departmentService'
import { ARABIC_REGEX, ENGLISH_REGEX } from '@/utils/validation'

type IncidentFormProps = {
  onCancel?: () => void
  onSuccess?: () => void
}

const IncidentForm = ({ onCancel, onSuccess }: IncidentFormProps) => {
  const dictionary = useDictionary()
  const params = useParams()
  const router = useRouter()
  const { lang: locale } = params
  const isArabic = locale === 'ar'

  const [loading, setLoading] = useState(false)
  const [loadingSites, setLoadingSites] = useState(false)
  const [sites, setSites] = useState<any[]>([])

  const shared = (dictionary['shared'] as any) || {}

  const reportIncidentSchema = v.object({
    type: v.pipe(v.number('Type is required'), v.minValue(0, 'Type is required')),
    incidentDateTime: v.pipe(v.string(), v.nonEmpty('Date and time are required')),
    workStartTime: v.pipe(v.string(), v.nonEmpty('Work start time is required')),
    departmentId: v.pipe(
      v.string(),
      v.nonEmpty('Location is required'),
      v.check(
        val => {
          // Only validate regex if it's a manual entry (doesn't exist in sites)
          const exists = sites.some(s => s.id === val)

          if (exists) return true

          return (isArabic ? ARABIC_REGEX : ENGLISH_REGEX).test(val)
        },
        isArabic ? 'يجب إدخال الموقع بالعربية' : 'Must be in English characters'
      )
    ),
    description: v.pipe(
      v.string(),
      v.nonEmpty(isArabic ? 'الوصف (الإنجليزية) مطلوب' : 'Description (English) is required'),
      v.regex(ENGLISH_REGEX, isArabic ? 'يجب الإكمال بالإنجليزية فقط' : 'Must be in English characters only')
    ),
    descriptionAr: v.pipe(
      v.string(),
      v.nonEmpty(isArabic ? 'الوصف (العربية) مطلوب' : 'Description (Arabic) is required'),
      v.regex(ARABIC_REGEX, isArabic ? 'يجب الإكمال بالعربية فقط' : 'Must be in Arabic characters only')
    ),
    recoveryAction: v.pipe(
      v.optional(v.string(), ''),
      v.check(
        val => {
          if (!val) return true

          return (isArabic ? ARABIC_REGEX : ENGLISH_REGEX).test(val)
        },
        isArabic ? 'الإجراء العلاجي يجب أن يكون بالعربية' : 'Recovery action must be in English'
      )
    ),
    hazardsRemoved: v.optional(v.boolean()),
    equipmentRepaired: v.optional(v.boolean()),
    priority: v.pipe(v.number('Priority is required'), v.minValue(0, 'Priority is required'))
  })

  type ReportIncidentSchema = v.InferInput<typeof reportIncidentSchema>

  useEffect(() => {
    const fetchSites = async () => {
      setLoadingSites(true)

      try {
        const response = await getSites()
        const data = Array.isArray(response) ? response : response.items || []

        setSites(data)
      } catch (error) {
        console.error('Failed to fetch sites', error)
      } finally {
        setLoadingSites(false)
      }
    }

    fetchSites()
  }, [])

  const {
    control,
    handleSubmit,
    watch,
    formState: { errors }
  } = useForm<ReportIncidentSchema>({
    resolver: valibotResolver(reportIncidentSchema),
    defaultValues: {
      type: '' as unknown as number,
      incidentDateTime: '',
      workStartTime: '',
      departmentId: '',
      description: '',
      descriptionAr: '',
      recoveryAction: '',
      hazardsRemoved: false,
      equipmentRepaired: false,
      priority: '' as unknown as number
    }
  })

  const incidentType = watch('type')

  const onSubmit = async (data: ReportIncidentSchema) => {
    setLoading(true)

    // Check if the value is an existing Site ID or a new string
    const selectedSite = sites.find(s => s.id === data.departmentId)
    const isManualEntry = !selectedSite && data.departmentId.length > 0

    try {
      await createIncident({
        type: data.type,
        incidentDateTime: data.incidentDateTime,
        workStartTime: data.workStartTime,
        departmentId: selectedSite ? data.departmentId : undefined,
        location: selectedSite ? selectedSite.name : data.departmentId,
        locationAr: selectedSite ? selectedSite.nameAr || selectedSite.name : data.departmentId,
        description: data.description,
        descriptionAr: data.descriptionAr,
        recoveryAction: data.recoveryAction,
        hazardsRemoved: data.hazardsRemoved,
        equipmentRepaired: data.equipmentRepaired,
        priority: data.priority
      })

      if (onSuccess) {
        onSuccess()
      } else {
        router.push(`/${locale}/incidents`)
      }

      toast.success(shared.SavedSuccessfully || (isArabic ? 'تم حفظ الحادث بنجاح' : 'Incident saved successfully'))
    } catch (error) {
      console.error(error)
      toast.error(shared.ErrorSaving || (isArabic ? 'حدث خطأ أثناء حفظ الحادث' : 'Error saving incident'))
    } finally {
      setLoading(false)
    }
  }

  const handleCancel = () => {
    if (onCancel) {
      onCancel()
    } else {
      router.push(`/${locale}/incidents`)
    }
  }

  return (
    <form noValidate autoComplete='off' onSubmit={handleSubmit(onSubmit)}>
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          mb: 6,
          animation: 'fadeInDown 0.6s ease-out'
        }}
      >
        <Box
          component='img'
          src='/images/smss/incidents/report-header.png'
          alt='Incident Report'
          sx={{
            width: 140,
            height: 140,
            objectFit: 'contain',
            filter: 'drop-shadow(0 8px 16px rgba(0,0,0,0.2))',
            mb: 2,
            animation: 'float 3s ease-in-out infinite',
            '@keyframes float': {
              '0%, 100%': { transform: 'translateY(0)' },
              '50%': { transform: 'translateY(-10px)' }
            },
            '@keyframes fadeInDown': {
              from: { opacity: 0, transform: 'translateY(-20px)' },
              to: { opacity: 1, transform: 'translateY(0)' }
            }
          }}
        />
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
          <i className='ri-file-add-line' style={{ fontSize: 28, color: 'var(--mui-palette-primary-main)' }} />
          <Typography
            variant='h5'
            sx={{
              fontWeight: 800,
              color: 'primary.main',
              textTransform: 'uppercase',
              letterSpacing: '1px',
              textAlign: 'center'
            }}
          >
            {dictionary['navigation'].module3_services?.report_incident || 'Report Incident'}
          </Typography>
        </Box>
        <Box sx={{ width: 60, height: 4, bgcolor: 'primary.main', mt: 1, borderRadius: 2, opacity: 0.6 }} />
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 4 }}>
        <Controller
          name='type'
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              select
              fullWidth
              variant='filled'
              label={dictionary['shared'].Type}
              error={Boolean(errors.type)}
              helperText={errors.type?.message}
            >
              <MenuItem value={0}>{dictionary['module_3'].incidents.types.incident}</MenuItem>
              <MenuItem value={1}>{dictionary['module_3'].incidents.types.workInjury}</MenuItem>
              <MenuItem value={2}>{dictionary['module_3'].incidents.types.nearMiss}</MenuItem>
              <MenuItem value={3}>{dictionary['module_3'].incidents.types.propertyDamage}</MenuItem>
            </TextField>
          )}
        />
        
        <Controller
          name='priority'
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              select
              fullWidth
              variant='filled'
              label={dictionary['shared'].Priority || 'Severity'}
              error={Boolean(errors.priority)}
              helperText={errors.priority?.message}
            >
              <MenuItem value={0}>{shared.SeverityLow || (locale === 'ar' ? 'منخفض' : 'Low')}</MenuItem>
              <MenuItem value={1}>{shared.SeverityMedium || (locale === 'ar' ? 'متوسط' : 'Medium')}</MenuItem>
              <MenuItem value={2}>{shared.SeverityHigh || (locale === 'ar' ? 'مرتفع' : 'High')}</MenuItem>
              <MenuItem value={3}>{shared.SeverityCritical || (locale === 'ar' ? 'حرج' : 'Critical')}</MenuItem>
            </TextField>
          )}
        />

        <Controller
          name='incidentDateTime'
          control={control}
          render={({ field }) => (
            <AppReactDatepicker
              selected={field.value ? new Date(field.value) : null}
              onChange={(date: Date | null) => field.onChange(date?.toISOString() || '')}
              showTimeSelect
              dateFormat='Pp'
              customInput={
                <TextField
                  fullWidth
                  variant='filled'
                  label={dictionary['shared'].Date}
                  error={Boolean(errors.incidentDateTime)}
                  helperText={errors.incidentDateTime?.message}
                />
              }
            />
          )}
        />

        <Controller
          name='workStartTime'
          control={control}
          render={({ field }) => (
            <AppReactDatepicker
              selected={field.value ? new Date(field.value) : null}
              onChange={(date: Date | null) => field.onChange(date?.toISOString() || '')}
              showTimeSelect
              dateFormat='Pp'
              customInput={
                <TextField
                  fullWidth
                  variant='filled'
                  label={`${dictionary['shared'].Date} (Work Start Time)`}
                  error={Boolean(errors.workStartTime)}
                  helperText={errors.workStartTime?.message}
                />
              }
            />
          )}
        />

        <Controller
          name='departmentId'
          control={control}
          render={({ field }) => (
            <Autocomplete
              freeSolo
              options={sites}
              getOptionLabel={option => {
                if (typeof option === 'string') return option

                return locale === 'ar' ? option.nameAr || option.name : option.name
              }}
              value={sites.find(s => s.id === field.value) || field.value || ''}
              onChange={(_, newValue) => {
                if (typeof newValue === 'string') {
                  field.onChange(newValue)
                } else {
                  field.onChange(newValue?.id || '')
                }
              }}
              onInputChange={(_, newInputValue) => {
                // This ensures that when user types, the form value updates
                field.onChange(newInputValue)
              }}
              renderInput={params => (
                <TextField
                  {...params}
                  fullWidth
                  variant='filled'
                  label={dictionary['shared'].Location}
                  placeholder={shared.PickOrTypeLocation || (locale === 'ar' ? 'إختر أو اكتب الموقع...' : 'Pick or type location...')}
                  error={Boolean(errors.departmentId)}
                  helperText={errors.departmentId?.message}
                  InputProps={{
                    ...params.InputProps,
                    endAdornment: (
                      <>
                        {loadingSites ? <CircularProgress color='inherit' size={20} /> : null}
                        {params.InputProps.endAdornment}
                      </>
                    )
                  }}
                />
              )}
            />
          )}
        />

        <Controller
          name='recoveryAction'
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              fullWidth
              variant='filled'
              label={shared.RecoveryAction || 'Immediate Recovery Action'}
            />
          )}
        />

        {/* Toggles Row */}
        <Box
          sx={{
            gridColumn: { md: 'span 2' },
            display: 'flex',
            flexWrap: 'wrap',
            gap: 4
          }}
        >
          <Controller
            name='hazardsRemoved'
            control={control}
            render={({ field }) => (
              <FormControlLabel
                control={<Switch checked={field.value} onChange={e => field.onChange(e.target.checked)} />}
                label={shared.HazardsRemoved || 'Hazards Removed from site?'}
                sx={{
                  ml: 0,
                  flex: 1,
                  minWidth: 250,
                  height: 56,
                  bgcolor: 'action.hover',
                  borderRadius: '6px',
                  px: 4,
                  border: '1px solid',
                  borderColor: 'divider',
                  '&:hover': { bgcolor: 'action.selected' }
                }}
              />
            )}
          />

          {incidentType === 3 && (
            <Controller
              name='equipmentRepaired'
              control={control}
              render={({ field }) => (
                <FormControlLabel
                  control={<Switch checked={field.value} onChange={e => field.onChange(e.target.checked)} />}
                  label={shared.EquipmentRepaired || 'Asset/Equipment Repaired?'}
                  sx={{
                    ml: 0,
                    flex: 1,
                    minWidth: 250,
                    height: 56,
                    bgcolor: 'action.hover',
                    borderRadius: '6px',
                    px: 4,
                    border: '1px solid',
                    borderColor: 'divider',
                    '&:hover': { bgcolor: 'action.selected' }
                  }}
                />
              )}
            />
          )}
        </Box>

        <Box
          sx={{
            gridColumn: { md: 'span 2' },
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
            gap: 4
          }}
        >
          <Controller
            name='description'
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                fullWidth
                multiline
                rows={4}
                variant='filled'
                label={shared.DescriptionEn || 'Description (English)'}
                placeholder='Type English description here...'
                error={Boolean(errors.description)}
                helperText={errors.description?.message}
              />
            )}
          />

          <Controller
            name='descriptionAr'
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                fullWidth
                multiline
                rows={4}
                variant='filled'
                label={shared.DescriptionAr || 'Description (Arabic)'}
                placeholder='اكتب الوصف بالعربي هنا...'
                inputProps={{ dir: 'rtl' }}
                error={Boolean(errors.descriptionAr)}
                helperText={errors.descriptionAr?.message}
              />
            )}
          />
        </Box>
      </Box>

      <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, mt: 4 }}>
        <Button variant='outlined' color='secondary' onClick={handleCancel}>
          {dictionary['shared'].Cancel}
        </Button>
        <Button variant='contained' type='submit' disabled={loading}>
          {loading ? dictionary['shared'].Loading : dictionary['shared'].Confirm || 'Submit'}
        </Button>
      </Box>
    </form>
  )
}

export default IncidentForm
