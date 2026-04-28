import { useMemo, useState } from 'react'

import { useParams } from 'next/navigation'

import * as v from 'valibot'
import { Chip, Typography, Box, Button, Tooltip } from '@mui/material'
import { useWatch, type Control } from 'react-hook-form'

import { useDictionary } from '@/contexts/DictionaryContext'
import { useInjuries } from '@/hooks/useInjuries'
import { createInjury, deleteInjury, updateInjury } from '@/services/incident'
import type { Injury, InjuryPayload } from '@/types/incidents'
import IncidentCrudSection, {
  type CrudColumn,
  type CrudFieldConfig
} from '@/components/ssmsComponents/incidents/IncidentCrudSection'
import UserPicker from '@/components/ssmsComponents/UserPicker'
import { BODY_PARTS_MAP_AR, BODY_PARTS_MAP_EN, BODY_PARTS_REVERSE_MAP_ALL } from '@/data/bodyPartsData'
import { ARABIC_REGEX, ENGLISH_REGEX } from '@/utils/validation'

import BodyMap from '@/components/ssmsComponents/incidents/BodyMap'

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
  const value = useWatch({ control, name: 'bodyArea' }) as string
  const parts = (value || '').split(',').filter(Boolean)

  if (parts.length === 0) return null

  return (
    <Box
      sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mb: 4, p: 4, bgcolor: 'background.neutral', borderRadius: 1 }}
    >
      <Typography variant='subtitle2' sx={{ width: '100%', mb: 1 }}>
        {dictionary['shared']?.SelectedAreas || 'Selected Areas'}:
      </Typography>
      {parts.map(part => (
        <Chip
          key={part}
          label={part}
          onDelete={() => {
            const newValue = parts.filter(p => p !== part).join(',')

            setValue('bodyArea', newValue)
          }}
          size='small'
          color='primary'
          variant='outlined'
        />
      ))}
      <Button size='small' color='error' onClick={() => setValue('bodyArea', '')} sx={{ ml: 'auto' }}>
        {dictionary['shared']?.ClearAll || (isArabic ? 'مسح الكل' : 'Clear All')}
      </Button>
    </Box>
  )
}

const InjuriesSection = ({ incidentId, onExport, exporting }: Props) => {
  const { lang: locale } = useParams()
  const dictionary = useDictionary()
  const isArabic = locale === 'ar'
  const { data: injuries } = useInjuries(incidentId)
  const shared = (dictionary['shared'] as any) || {}

  const injuryFormSchema = v.object({
    personName: v.pipe(
      v.string(),
      v.nonEmpty(isArabic ? 'اسم الشخص مطلوب' : 'Person name is required'),
      v.check(
        val => ARABIC_REGEX.test(val) || ENGLISH_REGEX.test(val),
        isArabic ? 'يجب الإكمال بالعربية أو الإنجليزية' : 'Must be in Arabic or English characters'
      )
    ),
    jobTitle: v.optional(v.string(), ''),
    injuryType: v.pipe(
      v.number(isArabic ? 'نوع الإصابة مطلوب' : 'Injury type is required'),
      v.minValue(1, isArabic ? 'نوع الإصابة مطلوب' : 'Injury type is required')
    ),
    bodyArea: v.pipe(v.string(), v.nonEmpty(isArabic ? 'منطقة الجسم مطلوبة' : 'Body area is required')),
    firstAidType: v.pipe(
      v.number(isArabic ? 'نوع الإسعافات الأولية مطلوب' : 'First aid type is required'),
      v.minValue(1, isArabic ? 'نوع الإسعافات الأولية مطلوب' : 'First aid type is required')
    ),
    healthStatus: v.pipe(
      v.number(isArabic ? 'الحالة الصحية مطلوبة' : 'Health status is required'),
      v.minValue(1, isArabic ? 'الحالة الصحية مطلوبة' : 'Health status is required')
    ),
    classification: v.pipe(
      v.number(isArabic ? 'تصنيف الإصابة مطلوب' : 'Injury classification is required'),
      v.minValue(1, isArabic ? 'تصنيف الإصابة مطلوب' : 'Injury classification is required')
    )
  })

  const defaultFormValues: InjuryPayload = {
    personName: '',
    jobTitle: '',
    injuryType: 0,
    bodyArea: '',
    firstAidType: 0,
    healthStatus: 0,
    classification: 0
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

  const defaultClassificationOptions: SelectOption[] = [
    { value: 1, label: shared.LTI || 'LTI - Lost Time Injury' },
    { value: 2, label: shared.MTC || 'MTC - Medical Treatment Case' },
    { value: 3, label: shared.RWC || 'RWC - Restricted Work Case' },
    { value: 4, label: shared.FAC || 'FAC - First Aid Case' }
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
    () =>
      mergeSelectOptions(
        defaultInjuryTypeOptions,
        injuries,
        injury => injury.injuryType,
        injury => injury.injuryTypeName
      ),
    [injuries, defaultInjuryTypeOptions]
  )

  const firstAidTypeOptions = useMemo(
    () =>
      mergeSelectOptions(
        defaultFirstAidTypeOptions,
        injuries,
        injury => injury.firstAidType,
        injury => injury.firstAidTypeName
      ),
    [injuries, defaultFirstAidTypeOptions]
  )

  const healthStatusOptions = useMemo(
    () =>
      mergeSelectOptions(
        defaultHealthStatusOptions,
        injuries,
        injury => injury.healthStatus,
        injury => injury.healthStatusName
      ),
    [injuries, defaultHealthStatusOptions]
  )

  const classificationOptions = useMemo(
    () =>
      mergeSelectOptions(
        defaultClassificationOptions,
        injuries,
        injury => injury.classification,
        injury => injury.classificationName
      ),
    [injuries, defaultClassificationOptions]
  )

  const columns: CrudColumn<Injury>[] = [
    {
      header: shared.PersonName || 'Person Name',
      render: injury => (
        <Typography variant='body2' fontWeight={600} color='text.primary'>
          {injury.personName}
        </Typography>
      )
    },
    {
      header: isArabic ? 'تصنيف EHS' : 'EHS Classification',
      render: injury => (
        <Chip
          label={injury.classificationName || (isArabic ? 'غير محدد' : 'N/A')}
          size='small'
          variant='tonal'
          color={
            injury.classification === 1 ? 'error' : 
            injury.classification === 2 ? 'warning' : 
            injury.classification === 3 ? 'info' : 'success'
          }
          sx={{ borderRadius: '4px', fontWeight: 700 }}
        />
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
        const areas = (injury.bodyArea || '')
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
      name: 'personName',
      label: shared.PersonName || 'Person Name / اسم الشخص المصاب',
      type: 'custom',
      gridCols: 12,
      render: (field, { setValue }, errors) => (
        <UserPicker
          label={shared.PersonName || 'Person Name'}
          value={field.value || ''}
          error={Boolean(errors?.personName)}
          helperText={(errors?.personName as any)?.message}
          locale={locale as string}
          onChange={(name, jobTitle) => {
            field.onChange(name)

            if (jobTitle) {
              setValue('jobTitle', jobTitle)
            }
          }}
        />
      )
    },
    { name: 'jobTitle', label: shared.JobTitle || 'Job Title', type: 'text', gridCols: 12 },
    {
      name: 'injuryType',
      label: shared.InjuryType || 'Injury Type',
      type: 'select',
      options: injuryTypeOptions,
      gridCols: 12
    },
    {
      name: 'classification',
      label: isArabic ? 'تصنيف الإصابة (EHS)' : 'Injury Classification (EHS)',
      type: 'select',
      options: classificationOptions,
      gridCols: 12
    },
    {
      name: 'firstAidType',
      label: shared.FirstAid || 'First Aid Type',
      type: 'select',
      options: firstAidTypeOptions,
      gridCols: 12
    },
    {
      name: 'healthStatus',
      label: shared.HealthStatus || 'Health Status',
      type: 'select',
      options: healthStatusOptions,
      gridCols: 12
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
                const mapping = isArabic ? BODY_PARTS_MAP_AR : BODY_PARTS_MAP_EN
                const labels = selectedSlugs.map((slug: string) => mapping[slug] || slug)

                field.onChange(labels.join(','))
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
      addPermission='Incidents.Edit'
      editPermission='Incidents.Edit'
      deletePermission='Incidents.Delete'
      splitLayout={true}
      onExport={onExport}
      exporting={exporting}
      mapItemToFormValues={item => ({
        personName: item.personName,
        jobTitle: item.jobTitle,
        injuryType: item.injuryType,
        bodyArea: item.bodyArea,
        firstAidType: item.firstAidType,
        healthStatus: item.healthStatus,
        classification: item.classification
      })}
    />
  )
}

export default InjuriesSection
