import { useMemo } from 'react'

import { useDictionary } from '@/contexts/DictionaryContext'

import { Chip, Typography } from '@mui/material'
import * as v from 'valibot'

import { useInjuries } from '@/hooks/useInjuries'
import { createInjury, deleteInjury, updateInjury } from '@/services/incidentService'
import type { Injury, InjuryPayload } from '@/types/incidents'
import IncidentCrudSection, { type CrudColumn, type CrudFieldConfig } from '@/components/ssmsComponents/IncidentCrudSection'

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

const InjuriesSection = ({ incidentId }: Props) => {
  const dictionary = useDictionary()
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
    { header: shared.BodyArea || 'Body Area', render: injury => injury.bodyArea },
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
    { name: 'personName', label: shared.PersonName || 'Person Name', type: 'text' },
    { name: 'jobTitle', label: shared.JobTitle || 'Job Title', type: 'text' },
    { name: 'injuryType', label: shared.InjuryType || 'Injury Type', type: 'select', options: injuryTypeOptions },
    { name: 'bodyArea', label: shared.BodyArea || 'Body Area', type: 'text' },
    { name: 'firstAidType', label: shared.FirstAid || 'First Aid Type', type: 'select', options: firstAidTypeOptions },
    { name: 'healthStatus', label: shared.HealthStatus || 'Health Status', type: 'select', options: healthStatusOptions }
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
