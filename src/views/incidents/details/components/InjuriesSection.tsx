import { useMemo, useState } from 'react'

import { useParams } from 'next/navigation'

import * as v from 'valibot'
import { Chip, Typography, Box, Button, ButtonGroup } from '@mui/material'
import { useWatch, type Control } from 'react-hook-form'

import { useDictionary } from '@/contexts/DictionaryContext'

import { useInjuries } from '@/hooks/useInjuries'
import { createInjury, deleteInjury, updateInjury } from '@/services/incident'
import type { Injury, InjuryPayload } from '@/types/incidents'
import IncidentCrudSection, { type CrudColumn, type CrudFieldConfig } from '@/components/ssmsComponents/incidents/IncidentCrudSection'
import { BODY_PARTS_MAP_AR, BODY_PARTS_MAP_EN, BODY_PARTS_REVERSE_MAP_ALL } from '@/data/bodyPartsData'

type Props = {
  incidentId: string
}

type SelectOption = {
  value: number
  label: string
}

const defaultInjuryTypeOptions: SelectOption[] = [
  { value: 1, label: 'Minor Injury' },
  { value: 2, label: 'Fracture' },
  { value: 3, label: 'Burn' },
  { value: 4, label: 'Laceration' },
  { value: 5, label: 'Other' }
]

const defaultFirstAidTypeOptions: SelectOption[] = [
  { value: 1, label: 'On-site First Aid' },
  { value: 2, label: 'Clinic Treatment' },
  { value: 3, label: 'Hospital Referral' }
]

const defaultHealthStatusOptions: SelectOption[] = [
  { value: 1, label: 'Stable' },
  { value: 2, label: 'Under Observation' },
  { value: 3, label: 'Serious' },
  { value: 4, label: 'Critical' }
]

const injuryFormSchema = v.object({
  personName: v.pipe(v.string(), v.nonEmpty('Person name is required')),
  jobTitle: v.pipe(v.string(), v.nonEmpty('Job title is required')),
  injuryType: v.pipe(v.number('Injury type is required'), v.minValue(1, 'Injury type is required')),
  bodyArea: v.pipe(v.string(), v.nonEmpty('Body area is required')),
  firstAidType: v.pipe(v.number('First aid type is required'), v.minValue(1, 'First aid type is required')),
  healthStatus: v.pipe(v.number('Health status is required'), v.minValue(1, 'Health status is required'))
})

const defaultFormValues: InjuryPayload = {
  personName: '',
  jobTitle: '',
  injuryType: 0,
  bodyArea: '',
  firstAidType: 0,
  healthStatus: 0
}



const mergeSelectOptions = (
  defaults: SelectOption[],
  injuries: Injury[],
  valueSelector: (injury: Injury) => number,
  labelSelector: (injury: Injury) => string
): SelectOption[] => {
  const optionsMap = new Map<number, string>()

  defaults.forEach(option => {
    optionsMap.set(option.value, option.label)
  })

  injuries.forEach(injury => {
    const value = valueSelector(injury)

    if (!optionsMap.has(value)) {
      const label = labelSelector(injury)

      optionsMap.set(value, label || String(value))
    }
  })

  return Array.from(optionsMap.entries()).map(([value, label]) => ({ value, label }))
}


import BodyMap from '@/components/ssmsComponents/incidents/BodyMap'

interface BodyAreaSummaryProps {
  control: Control<InjuryPayload>
  dictionary: any
  setValue: any
}

const BodyAreaSummary = ({ control, dictionary, setValue }: BodyAreaSummaryProps) => {
  const value = useWatch({
    control,
    name: 'bodyArea'
  }) || ''

  let selectedParts: string[] = []

  if (value.startsWith('[') && value.endsWith(']')) {
    try {
      const parsed = JSON.parse(value)

      if (Array.isArray(parsed)) {
        selectedParts = parsed
      }
    } catch (e) {}
  } else {
    selectedParts = value.split(',').filter(Boolean)
  }

  return (
    <Box sx={{ p: 3, bgcolor: 'action.hover', borderRadius: '8px', border: '1px dashed', borderColor: 'divider' }}>
      <Typography variant='caption' fontWeight={700} sx={{ display: 'block', mb: 1, textTransform: 'uppercase' }}>
        {dictionary['shared']?.SelectedAreas || 'Selected Areas / المناطق المحددة'}
      </Typography>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
        {selectedParts.length === 0 ? (
          <Typography variant='body2' color='text.disabled' sx={{ fontStyle: 'italic' }}>
            No areas selected
          </Typography>
        ) : (
          selectedParts.map(id => (
            <Chip
              key={id}
              label={id.replace(/-/g, ' ')}
              size='small'
              color='error'
              variant='tonal'
              onDelete={() => {
                const updated = selectedParts.filter(p => p !== id)

                setValue('bodyArea', updated.join(','))
              }}
            />
          ))
        )}
      </Box>
    </Box>
  )
}

const InjuriesSection = ({ incidentId }: Props) => {
  const dictionary = useDictionary()
  const { lang } = useParams()
  const isArabic = lang === 'ar'
  const { data: injuries } = useInjuries(incidentId)
  const shared = (dictionary['shared'] as any) || {}

  const injuryTypeOptions = useMemo(
    () =>
      mergeSelectOptions(
        defaultInjuryTypeOptions,
        injuries,
        injury => injury.injuryType,
        injury => injury.injuryTypeName
      ),
    [injuries]
  )

  const firstAidTypeOptions = useMemo(
    () =>
      mergeSelectOptions(
        defaultFirstAidTypeOptions,
        injuries,
        injury => injury.firstAidType,
        injury => injury.firstAidTypeName
      ),
    [injuries]
  )

  const healthStatusOptions = useMemo(
    () =>
      mergeSelectOptions(
        defaultHealthStatusOptions,
        injuries,
        injury => injury.healthStatus,
        injury => injury.healthStatusName
      ),
    [injuries]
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
    { header: shared.JobTitle || 'Job Title', render: injury => injury.jobTitle },
    {
      header: shared.InjuryType || 'Injury Type',
      render: injury => <Chip label={injury.injuryTypeName} size='small' variant='outlined' sx={{ borderRadius: '4px' }} />
    },
    {
      header: shared.BodyAreas || 'Injury Areas',
      render: injury => (injury.bodyArea || '').replace(/,/g, '، ')
    },
    { header: shared.FirstAid || 'First Aid', render: injury => injury.firstAidTypeName },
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
      name: 'bodyArea',
      key: 'bodyAreaSummary',
      label: dictionary['shared']?.SelectedAreas || 'Selected Areas',
      type: 'custom',
      gridCols: 12,
      render: (field, { control, setValue }) => <BodyAreaSummary control={control as any} dictionary={dictionary} setValue={setValue} />
    },
    { name: 'jobTitle', label: shared.JobTitle || 'Job Title', type: 'text', gridCols: 12 },
    { name: 'personName', label: shared.PersonName || 'Person Name', type: 'text', gridCols: 12 },
    { name: 'injuryType', label: shared.InjuryType || 'Injury Type', type: 'select', options: injuryTypeOptions, gridCols: 12 },
    { name: 'firstAidType', label: shared.FirstAid || 'First Aid Type', type: 'select', options: firstAidTypeOptions, gridCols: 12 },
    { name: 'healthStatus', label: shared.HealthStatus || 'Health Status', type: 'select', options: healthStatusOptions, gridCols: 12 },
    {
      name: 'bodyArea',
      label: shared.BodyArea || 'Body Area',
      type: 'custom',
      gridCols: 12,
      render: (field, { setValue }) => {
        // Convert any labels (AR or EN) to slugs for the BodyMap
        const names = (field.value || '').split(',').filter(Boolean)
        const slugs = names.map((name: string) => BODY_PARTS_REVERSE_MAP_ALL[name] || BODY_PARTS_REVERSE_MAP_ALL[name.toLowerCase()] || name)
        const slugsValue = slugs.join(',')

        return (
          <BodyMap
            value={slugsValue}
            onChange={val => {
              // Convert slugs to localized names for saving
              const selectedSlugs = val.split(',').filter(Boolean)
              const mapping = isArabic ? BODY_PARTS_MAP_AR : BODY_PARTS_MAP_EN
              const labels = selectedSlugs.map((slug: string) => mapping[slug] || slug)

              field.onChange(labels.join(','))
            }}
          />
        )
      }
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
      splitLayout={true}
      mapItemToFormValues={item => ({
        personName: item.personName,
        jobTitle: item.jobTitle,
        injuryType: item.injuryType,
        bodyArea: item.bodyArea,
        firstAidType: item.firstAidType,
        healthStatus: item.healthStatus
      })}
    />
  )
}

export default InjuriesSection
