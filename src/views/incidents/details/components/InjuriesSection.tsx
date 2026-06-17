import { useMemo, useRef, useState } from 'react'

import { useParams } from 'next/navigation'

import * as v from 'valibot'
import {
  Autocomplete,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogContent,
  FormControlLabel,
  IconButton,
  Switch,
  TextField,
  Tooltip,
  Typography,
  createFilterOptions
} from '@mui/material'
import { useWatch, type Control } from 'react-hook-form'
import { toast } from 'react-hot-toast'

import { useDictionary } from '@/contexts/DictionaryContext'
import { useInjuries } from '@/hooks/useInjuries'
import { createInjury, deleteInjury, updateInjury, uploadInjuryImage } from '@/services/incident'
import type { Injury, InjuryPayload } from '@/types/incidents'
import IncidentCrudSection, {
  type CrudColumn,
  type CrudFieldConfig
} from '@/components/ssmsComponents/incidents/IncidentCrudSection'
import UserPicker from '@/components/ssmsComponents/UserPicker'
import BilingualField from '@/components/form/BilingualField'
import { BODY_PARTS_MAP_AR, BODY_PARTS_MAP_EN, BODY_PARTS_REVERSE_MAP_ALL } from '@/data/bodyPartsData'
import { ARABIC_REGEX, ENGLISH_REGEX } from '@/utils/validation'
import BodyMap from '@/components/ssmsComponents/incidents/BodyMap'

import { PERMISSIONS } from '@/features/permissions/constants/permissions'

type Props = {
  incidentId: string
  onExport?: () => void
  exporting?: boolean
}

type SelectOption = {
  value: number
  label: string
}

const BodyAreaSummary = ({
  control,
  dictionary,
  setValue
}: {
  control: Control<any>
  dictionary: any
  setValue: any
}) => {
  const isArabic = dictionary.lang === 'ar'
  const enValue = useWatch({ control, name: 'bodyArea' }) as string
  const arValue = useWatch({ control, name: 'bodyAreaAr' }) as string
  const enParts = (enValue || '').split(',').filter(Boolean)
  const arParts = (arValue || '').split(',').filter(Boolean)
  const displayParts = isArabic ? arParts : enParts

  if (displayParts.length === 0) return null

  const handleDelete = (label: string) => {
    const slug = BODY_PARTS_REVERSE_MAP_ALL[label] || BODY_PARTS_REVERSE_MAP_ALL[label.toLowerCase()] || label
    const removedEn = BODY_PARTS_MAP_EN[slug] || slug
    const removedAr = BODY_PARTS_MAP_AR[slug] || slug

    setValue('bodyArea', enParts.filter(p => p !== removedEn).join(','))
    setValue('bodyAreaAr', arParts.filter(p => p !== removedAr).join(','))
  }

  return (
    <Box
      sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mb: 4, p: 4, bgcolor: 'background.neutral', borderRadius: 1 }}
    >
      <Typography variant='subtitle2' sx={{ width: '100%', mb: 1 }}>
        {dictionary['shared']?.SelectedAreas || 'Selected Areas'}:
      </Typography>
      {displayParts.map(part => (
        <Chip
          key={part}
          label={part}
          onDelete={() => handleDelete(part)}
          size='small'
          color='primary'
          variant='outlined'
        />
      ))}
      <Button size='small' color='error' onClick={() => { setValue('bodyArea', ''); setValue('bodyAreaAr', '') }} sx={{ ml: 'auto' }}>
        {dictionary['shared']?.ClearAll || 'Clear All'}
      </Button>
    </Box>
  )
}

const PersonNameField = ({
  field,
  control,
  setValue,
  errors,
  locale,
  dictionary
}: {
  field: any
  control: Control<any>
  setValue: any
  errors: any
  locale: string
  dictionary: any
}) => {
  const isEmployee = useWatch({ control, name: 'isEmployee' })
  const shared = (dictionary['shared'] as any) || {}

  if (isEmployee) {
    return (
      <UserPicker
        label={shared.PersonName || 'Person Name'}
        value={field.value || ''}
        error={Boolean(errors?.personName)}
        helperText={(errors?.personName as any)?.message}
        locale={locale}
        onChange={(name, jobTitle, id, nameAr, jobTitleAr) => {
          field.onChange(name)
          if (nameAr !== undefined) setValue('personNameAr', nameAr || '')
          if (jobTitle !== undefined) setValue('jobTitle', jobTitle || '')
          if (jobTitleAr !== undefined) setValue('jobTitleAr', jobTitleAr || '')
          setValue('employeeId', id || '')
        }}
      />
    )
  }

  return (
    <BilingualField
      label={shared.PersonName || 'Person Name'}
      enName='personName'
      arName='personNameAr'
      control={control}
      enError={(errors?.personName as any)?.message}
      arError={(errors?.personNameAr as any)?.message}
    />
  )
}

const JobTitleField = ({
  control,
  errors,
  label
}: {
  control: Control<any>
  errors: any
  label: string
}) => {
  const isEmployee = useWatch({ control, name: 'isEmployee' })

  if (isEmployee) return null

  return (
    <BilingualField
      label={label}
      enName='jobTitle'
      arName='jobTitleAr'
      control={control}
      enError={(errors?.jobTitle as any)?.message}
      arError={(errors?.jobTitleAr as any)?.message}
    />
  )
}

type CreatableOption = SelectOption & { inputValue?: string }

const creatableFilter = createFilterOptions<CreatableOption>()

const CreatableSelect = ({
  value,
  onChange,
  options,
  onAddOption,
  label,
  error,
  helperText,
  isArabic
}: {
  value: number
  onChange: (val: number) => void
  options: SelectOption[]
  onAddOption: (opt: SelectOption) => void
  label: string
  error?: boolean
  helperText?: string
  isArabic?: boolean
}) => {
  const selected = (options as CreatableOption[]).find(o => o.value === value) || null

  return (
    <Autocomplete<CreatableOption, false, false, true>
      value={selected}
      options={options as CreatableOption[]}
      selectOnFocus
      clearOnBlur
      handleHomeEndKeys
      freeSolo
      onChange={(_, newValue) => {
        if (!newValue || typeof newValue === 'string') return

        if (newValue.inputValue) {
          const maxVal = Math.max(0, ...options.map(o => o.value))
          const newOpt: SelectOption = { value: maxVal + 1, label: newValue.inputValue }

          onAddOption(newOpt)
          onChange(newOpt.value)
        } else {
          onChange(newValue.value)
        }
      }}
      filterOptions={(opts, params) => {
        const filtered = creatableFilter(opts, params)
        const input = params.inputValue.trim()
        const exists = opts.some(o => o.label.toLowerCase() === input.toLowerCase())

        if (input && !exists) {
          filtered.push({
            inputValue: input,
            value: -1,
            label: isArabic ? `إضافة "${input}"` : `Add "${input}"`
          })
        }

        return filtered
      }}
      getOptionLabel={opt => {
        if (typeof opt === 'string') return opt
        if (opt.inputValue) return opt.inputValue

        return opt.label
      }}
      renderOption={(props, opt) => {
        const { key, ...rest } = props as any

        return (
          <li key={key} {...rest}>
            {opt.inputValue ? (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'primary.main', fontStyle: 'italic' }}>
                <i className='ri-add-circle-line' style={{ fontSize: '1rem' }} />
                {opt.label}
              </Box>
            ) : (
              opt.label
            )}
          </li>
        )
      }}
      renderInput={params => (
        <TextField
          {...params}
          variant='filled'
          label={label}
          error={error}
          helperText={helperText}
        />
      )}
    />
  )
}

const InjuryImageUpload = ({
  control,
  setValue,
  incidentId,
  isArabic
}: {
  control: Control<any>
  setValue: any
  incidentId: string
  isArabic: boolean
}) => {
  const [uploading, setUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const injuryImageUrl = useWatch({ control, name: 'injuryImageUrl' })
  const dictionary = useDictionary()
  const shared = (dictionary['shared'] as any) || {}

  const fullImageUrl = injuryImageUrl
    ? injuryImageUrl.startsWith('http')
      ? injuryImageUrl
      : `${(process.env.NEXT_PUBLIC_API_URL || '').replace(/\/api$/, '')}${injuryImageUrl}`
    : ''

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]

    if (!file) return
    setUploading(true)

    try {
      const url = await uploadInjuryImage(incidentId, file)

      setValue('injuryImageUrl', url)
      toast.success(shared.ImageUploadSuccess || 'Image uploaded successfully')
    } catch {
      toast.error(shared.ImageUploadError || 'Image upload failed')
    } finally {
      setUploading(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <input
        type='file'
        ref={fileInputRef}
        onChange={handleFileChange}
        accept='image/*'
        style={{ display: 'none' }}
      />
      {fullImageUrl ? (
        <Box
          sx={{
            position: 'relative',
            width: '100%',
            height: 200,
            overflow: 'hidden',
            border: '1px solid',
            borderColor: 'divider',
            bgcolor: 'action.hover'
          }}
        >
          <img src={fullImageUrl} alt='Injury' style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
          <Box
            sx={{
              position: 'absolute',
              top: 8,
              right: 8,
              display: 'flex',
              gap: 1
            }}
          >
            <Button
              variant='contained'
              color='error'
              size='small'
              onClick={() => setValue('injuryImageUrl', '')}
              sx={{ minWidth: 0, px: 1 }}
            >
              <i className='ri-delete-bin-line' />
            </Button>
            <Button
              variant='contained'
              color='primary'
              size='small'
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              sx={{ minWidth: 0, px: 1 }}
            >
              {uploading ? <CircularProgress size={14} color='inherit' /> : <i className='ri-refresh-line' />}
            </Button>
          </Box>
        </Box>
      ) : (
        <Box
          onClick={() => !uploading && fileInputRef.current?.click()}
          sx={{
            width: '100%',
            height: 120,
            border: '2px dashed',
            borderColor: 'divider',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 1,
            cursor: uploading ? 'not-allowed' : 'pointer',
            color: 'text.secondary',
            transition: 'border-color 0.2s',
            '&:hover': { borderColor: 'primary.main', color: 'primary.main' }
          }}
        >
          {uploading ? (
            <CircularProgress size={28} />
          ) : (
            <>
              <i className='ri-image-add-line' style={{ fontSize: '2rem' }} />
              <Typography variant='caption'>
                {shared.UploadInjuryImage || 'Click to upload injury image'}
              </Typography>
            </>
          )}
        </Box>
      )}
    </Box>
  )
}

const InjuriesSection = ({ incidentId, onExport, exporting }: Props) => {
  const { lang: locale } = useParams()
  const dictionary = useDictionary()
  const isArabic = locale === 'ar'
  const { data: injuries } = useInjuries(incidentId)
  const shared = (dictionary['shared'] as any) || {}

  const [extraInjuryTypeOptions, setExtraInjuryTypeOptions] = useState<SelectOption[]>([])
  const [extraFirstAidTypeOptions, setExtraFirstAidTypeOptions] = useState<SelectOption[]>([])
  const [extraHealthStatusOptions, setExtraHealthStatusOptions] = useState<SelectOption[]>([])
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null)

  const injuryFormSchema = v.object({
    personName: v.pipe(
      v.string(),
      v.nonEmpty(shared.PersonNameRequired || 'Person name is required'),
      v.check(
        val => ARABIC_REGEX.test(val) || ENGLISH_REGEX.test(val),
        shared.ArabicOrEnglish || 'Must be in Arabic or English characters'
      )
    ),
    personNameAr: v.optional(v.string(), ''),
    jobTitle: v.optional(v.string(), ''),
    jobTitleAr: v.optional(v.string(), ''),
    companyName: v.optional(v.string(), ''),
    idNumber: v.optional(v.string(), ''),
    injuryType: v.pipe(
      v.number(shared.InjuryTypeRequired || 'Injury type is required'),
      v.minValue(1, shared.InjuryTypeRequired || 'Injury type is required')
    ),
    bodyArea: v.pipe(v.string(), v.nonEmpty(shared.BodyAreaRequired || 'Body area is required')),
    bodyAreaAr: v.optional(v.string(), ''),
    injuryImageUrl: v.optional(v.string(), ''),
    firstAidType: v.pipe(
      v.number(shared.FirstAidTypeRequired || 'First aid type is required'),
      v.minValue(1, shared.FirstAidTypeRequired || 'First aid type is required')
    ),
    firstAidDetails: v.optional(v.string(), ''),
    medicalFacility: v.optional(v.string(), ''),
    healthStatus: v.pipe(
      v.number(shared.HealthStatusRequired || 'Health status is required'),
      v.minValue(1, shared.HealthStatusRequired || 'Health status is required')
    ),
    isEmployee: v.optional(v.boolean(), false),
    employeeId: v.optional(v.string(), '')
  })

  const defaultFormValues: InjuryPayload = {
    personName: '',
    personNameAr: '',
    jobTitle: '',
    jobTitleAr: '',
    companyName: '',
    idNumber: '',
    injuryType: 0,
    bodyArea: '',
    bodyAreaAr: '',
    injuryImageUrl: '',
    firstAidType: 0,
    firstAidDetails: '',
    medicalFacility: '',
    healthStatus: 0,
    isEmployee: false,
    employeeId: ''
  }

  const defaultInjuryTypeOptions: SelectOption[] = [
    { value: 1, label: shared.MinorInjury || 'Minor Injury' },
    { value: 2, label: shared.Fracture || 'Fracture' },
    { value: 3, label: shared.Burn || 'Burn' },
    { value: 4, label: shared.Laceration || 'Laceration' },
    { value: 5, label: shared.Other || 'Other' }
  ]

  const defaultFirstAidTypeOptions: SelectOption[] = [
    { value: 1, label: shared.OnSiteFirstAid || 'On-site First Aid' },
    { value: 2, label: shared.TreatmentAtClinic || 'Clinic Treatment' },
    { value: 3, label: shared.HospitalReferral || 'Hospital Referral' }
  ]

  const defaultHealthStatusOptions: SelectOption[] = [
    { value: 1, label: shared.Stable || 'Stable' },
    { value: 2, label: shared.UnderObservation || 'Under Observation' },
    { value: 3, label: shared.Serious || 'Serious' },
    { value: 4, label: shared.Critical || 'Critical' }
  ]

  const mergeSelectOptions = (
    defaults: SelectOption[],
    data: any[] | undefined,
    valFn: (i: any) => number,
    labelFn: (i: any) => string
  ) => {
    const options = [...defaults]

    if (data) {
      data.forEach(item => {
        const val = valFn(item)
        const label = labelFn(item)

        if (val && !options.find(o => o.value === val)) {
          options.push({ value: val, label })
        }
      })
    }

    return options
  }

  const injuryTypeOptions = useMemo(
    () => mergeSelectOptions([...defaultInjuryTypeOptions, ...extraInjuryTypeOptions], injuries, i => i.injuryType, i => i.injuryTypeName),
    [injuries, defaultInjuryTypeOptions, extraInjuryTypeOptions]
  )

  const firstAidTypeOptions = useMemo(
    () => mergeSelectOptions([...defaultFirstAidTypeOptions, ...extraFirstAidTypeOptions], injuries, i => i.firstAidType, i => i.firstAidTypeName),
    [injuries, defaultFirstAidTypeOptions, extraFirstAidTypeOptions]
  )

  const healthStatusOptions = useMemo(
    () => mergeSelectOptions([...defaultHealthStatusOptions, ...extraHealthStatusOptions], injuries, i => i.healthStatus, i => i.healthStatusName),
    [injuries, defaultHealthStatusOptions, extraHealthStatusOptions]
  )

  const columns: CrudColumn<Injury>[] = [
    {
      header: shared.Image || 'Image',
      render: injury => {
        if (!injury.injuryImageUrl) return null

        const fullUrl = injury.injuryImageUrl.startsWith('http')
          ? injury.injuryImageUrl
          : `${(process.env.NEXT_PUBLIC_API_URL || '').replace(/\/api$/, '')}${injury.injuryImageUrl}`

        return (
          <Tooltip title={shared.ViewImage || 'View Image'}>
            <IconButton size='small' onClick={() => setLightboxUrl(fullUrl)} color='primary'>
              <i className='ri-image-2-line' style={{ fontSize: '1.2rem' }} />
            </IconButton>
          </Tooltip>
        )
      }
    },
    {
      header: shared.PersonName || 'Person Name',
      render: injury => (
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography variant='body2' fontWeight={600} color='text.primary'>
              {injury.personName}
            </Typography>
            <Chip
              label={injury.isEmployee ? (shared.Employee || 'Employee') : (shared.External || 'External')}
              size='small'
              color={injury.isEmployee ? 'primary' : 'default'}
              variant='tonal'
              sx={{ borderRadius: '4px', fontSize: '0.65rem' }}
            />
          </Box>
          {injury.jobTitle && (
            <Typography variant='caption' color='text.secondary'>
              {injury.jobTitle}
            </Typography>
          )}
          {!injury.isEmployee && injury.companyName && (
            <Typography variant='caption' color='text.disabled' sx={{ display: 'block' }}>
              {injury.companyName}
            </Typography>
          )}
        </Box>
      )
    },
    {
      header: shared.InjuryType || 'Injury Type',
      render: injury => (
        <Chip label={injury.injuryTypeName} size='small' variant='outlined' sx={{ borderRadius: '4px' }} />
      )
    },
    {
      header: shared.BodyAreas || 'Injury Areas',
      render: injury => {
        const raw = isArabic ? (injury.bodyAreaAr || injury.bodyArea) : injury.bodyArea

        const areas = (raw || '')
          .split(',')
          .map(s => s.trim())
          .filter(Boolean)

        if (areas.length <= 3) {
          return areas.join('، ')
        }

        const visibleAreas = areas.slice(0, 3).join('، ')
        const remainingCount = areas.length - 3

        return (
          <Tooltip title={areas.join('، ')}>
            <Typography variant='body2' component='span'>
              {visibleAreas}{' '}
              <Box
                component='span'
                sx={{
                  color: 'primary.main',
                  fontWeight: 600,
                  cursor: 'pointer',
                  fontSize: '0.75rem',
                  textDecoration: 'underline'
                }}
              >
                +{remainingCount}
              </Box>
            </Typography>
          </Tooltip>
        )
      }
    },
    {
      header: shared.FirstAid || 'First Aid',
      render: injury => (
        <Box>
          <Chip label={injury.firstAidTypeName} size='small' variant='outlined' sx={{ borderRadius: '4px' }} />
          {injury.medicalFacility && (
            <Typography variant='caption' color='text.secondary' sx={{ display: 'block', mt: 0.5 }}>
              {injury.medicalFacility}
            </Typography>
          )}
        </Box>
      )
    },
    {
      header: shared.HealthStatus || 'Health Status',
      render: injury => (
        <Chip
          label={injury.healthStatusName}
          size='small'
          sx={{
            fontWeight: 600,
            borderRadius: '4px',
            bgcolor: injury.healthStatusName?.includes('Serious')
              ? 'var(--mui-palette-error-lighterOpacity)'
              : 'var(--mui-palette-success-lighterOpacity)',
            color: injury.healthStatusName?.includes('Serious') ? 'error.main' : 'success.main',
            border: 'none'
          }}
        />
      )
    }
  ]

  const fields: CrudFieldConfig<InjuryPayload>[] = [
    {
      name: 'isEmployee',
      label: shared.IsCompanyEmployee || 'Is Company Employee?',
      type: 'custom',
      gridCols: 12,
      render: (field, { setValue }) => (
        <FormControlLabel
          control={
            <Switch
              checked={Boolean(field.value)}
              onChange={e => {
                field.onChange(e.target.checked)
                if (!e.target.checked) setValue('employeeId', '')
              }}
            />
          }
          label={shared.CompanyEmployee || 'Company Employee'}
        />
      )
    },
    {
      name: 'personName',
      label: shared.PersonName || 'Person Name',
      type: 'custom',
      gridCols: 12,
      render: (field, { setValue, control }, errors) => (
        <PersonNameField
          field={field}
          control={control as any}
          setValue={setValue}
          errors={errors}
          locale={locale as string}
          dictionary={dictionary}
        />
      )
    },
    {
      name: 'jobTitle',
      label: shared.JobTitle || 'Job Title',
      type: 'custom',
      gridCols: 12,
      render: (field, { control }, errors) => (
        <JobTitleField
          control={control as any}
          errors={errors}
          label={shared.JobTitle || 'Job Title'}
        />
      )
    },
    {
      name: 'companyName',
      label: shared.CompanyName || 'Company Name',
      type: 'text',
      gridCols: 12
    },
    {
      name: 'idNumber',
      label: shared.IDNumber || 'ID Number',
      type: 'text',
      gridCols: 12
    },
    {
      name: 'injuryType',
      label: shared.InjuryType || 'Injury Type',
      type: 'custom',
      gridCols: 12,
      render: (field, _, errors) => (
        <CreatableSelect
          value={field.value as number}
          onChange={field.onChange}
          options={injuryTypeOptions}
          onAddOption={opt => setExtraInjuryTypeOptions(prev => [...prev, opt])}
          label={shared.InjuryType || 'Injury Type'}
          error={Boolean((errors as any)?.injuryType)}
          helperText={((errors as any)?.injuryType as any)?.message}
          isArabic={isArabic}
        />
      )
    },
    {
      name: 'healthStatus',
      label: shared.HealthStatus || 'Health Status',
      type: 'custom',
      gridCols: 12,
      render: (field, _, errors) => (
        <CreatableSelect
          value={field.value as number}
          onChange={field.onChange}
          options={healthStatusOptions}
          onAddOption={opt => setExtraHealthStatusOptions(prev => [...prev, opt])}
          label={shared.HealthStatus || 'Health Status'}
          error={Boolean((errors as any)?.healthStatus)}
          helperText={((errors as any)?.healthStatus as any)?.message}
          isArabic={isArabic}
        />
      )
    },
    {
      name: 'firstAidType',
      label: shared.FirstAid || 'First Aid Type',
      type: 'custom',
      gridCols: 12,
      render: (field, _, errors) => (
        <CreatableSelect
          value={field.value as number}
          onChange={field.onChange}
          options={firstAidTypeOptions}
          onAddOption={opt => setExtraFirstAidTypeOptions(prev => [...prev, opt])}
          label={shared.FirstAid || 'First Aid Type'}
          error={Boolean((errors as any)?.firstAidType)}
          helperText={((errors as any)?.firstAidType as any)?.message}
          isArabic={isArabic}
        />
      )
    },
    {
      name: 'medicalFacility',
      label: shared.MedicalFacility || 'Medical Facility',
      type: 'text',
      gridCols: 12
    },
    {
      name: 'firstAidDetails',
      label: shared.FirstAidDetails || 'First Aid Details',
      type: 'text',
      gridCols: 12
    },
    {
      name: 'injuryImageUrl',
      label: shared.InjuryImage || 'Injury Image',
      type: 'custom',
      gridCols: 12,
      render: (field, { setValue, control }) => (
        <InjuryImageUpload
          control={control as any}
          setValue={setValue}
          incidentId={incidentId}
          isArabic={isArabic}
        />
      )
    },
    {
      name: 'bodyArea',
      label: shared.BodyArea || 'Body Area',
      type: 'custom',
      gridCols: 12,
      render: (field, { setValue }, errors) => {
        const names = (field.value || '')
          .split(',')
          .map((n: string) => n.trim())
          .filter(Boolean)

        const slugs = names.map(
          (name: string) => BODY_PARTS_REVERSE_MAP_ALL[name] || BODY_PARTS_REVERSE_MAP_ALL[name.toLowerCase()] || name
        )

        const slugsValue = slugs.join(',')

        return (
          <Box>
            <BodyMap
              value={slugsValue}
              onChange={val => {
                const selectedSlugs = val.split(',').filter(Boolean)
                const enLabels = selectedSlugs.map((slug: string) => BODY_PARTS_MAP_EN[slug] || slug)
                const arLabels = selectedSlugs.map((slug: string) => BODY_PARTS_MAP_AR[slug] || slug)

                field.onChange(enLabels.join(','))
                setValue('bodyAreaAr', arLabels.join(','))
              }}
            />
            {errors?.bodyArea && (
              <Typography color='error' variant='caption' sx={{ mt: 1, display: 'block', textAlign: 'center' }}>
                {(errors.bodyArea as any).message}
              </Typography>
            )}
          </Box>
        )
      }
    },
    {
      name: 'bodyArea',
      key: 'bodyAreaSummary',
      label: dictionary['shared']?.SelectedAreas || 'Selected Areas',
      type: 'custom',
      gridCols: 12,
      render: (field, { control, setValue }) => (
        <BodyAreaSummary control={control as any} dictionary={dictionary} setValue={setValue} />
      )
    }
  ]

  return (
    <>
    <Dialog open={Boolean(lightboxUrl)} onClose={() => setLightboxUrl(null)} maxWidth='sm' PaperProps={{ sx: { width: 480 } }}>
      <DialogContent sx={{ p: 2, position: 'relative', bgcolor: 'rgba(0,0,0,0.04)' }}>
        <IconButton
          onClick={() => setLightboxUrl(null)}
          size='small'
          sx={{ position: 'absolute', top: 8, right: 8, zIndex: 1, bgcolor: 'background.paper', '&:hover': { bgcolor: 'action.hover' } }}
        >
          <i className='ri-close-line' />
        </IconButton>
        {lightboxUrl && (
          <img src={lightboxUrl} alt='injury' style={{ width: '100%', maxHeight: '60vh', objectFit: 'contain', display: 'block', borderRadius: 4 }} />
        )}
      </DialogContent>
    </Dialog>
    <IncidentCrudSection<Injury, InjuryPayload>
      incidentId={incidentId}
      title={shared.RecordedInjuries || 'Recorded Injuries'}
      icon='ri-heart-pulse-line'
      iconBgColor='error.lighter'
      iconColor='error.main'
      addLabel={shared.AddInjury || 'Add Injury'}
      entityLabel={shared.Injury || 'Injury'}
      noDataMessage={shared.noInjuriesRecorded}
      columns={columns}
      formSchema={injuryFormSchema}
      defaultFormValues={defaultFormValues}
      fields={fields}
      useData={useInjuries}
      createService={createInjury}
      updateService={updateInjury}
      deleteService={deleteInjury}
      getItemName={item => item.personName}
      addPermission={PERMISSIONS.INCIDENTS.EDIT}
      editPermission={PERMISSIONS.INCIDENTS.EDIT}
      deletePermission={PERMISSIONS.INCIDENTS.DELETE}
      splitLayout={true}
      onExport={onExport}
      exporting={exporting}
      mapItemToFormValues={item => ({
        personName: item.personName,
        personNameAr: item.personNameAr || '',
        jobTitle: item.jobTitle || '',
        jobTitleAr: item.jobTitleAr || '',
        companyName: item.companyName || '',
        idNumber: item.idNumber || '',
        injuryType: item.injuryType,
        bodyArea: item.bodyArea,
        bodyAreaAr: item.bodyAreaAr || '',
        injuryImageUrl: item.injuryImageUrl || '',
        firstAidType: item.firstAidType,
        firstAidDetails: item.firstAidDetails || '',
        medicalFacility: item.medicalFacility || '',
        healthStatus: item.healthStatus,
        isEmployee: item.isEmployee || false,
        employeeId: item.employeeId || ''
      })}
    />
    </>
  )
}

export default InjuriesSection
