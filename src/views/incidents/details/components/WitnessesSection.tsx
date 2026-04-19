'use client'

import { useParams } from 'next/navigation'

import {
  Typography,
  Box,
  TextField,
  FormControlLabel,
  Switch,
  Chip,
} from '@mui/material'
import * as v from 'valibot'


import { useDictionary } from '@/contexts/DictionaryContext'
import { useWitnesses } from '@/hooks/useWitnesses'
import { createWitness, deleteWitness, updateWitness } from '@/services/incident'
import type { Witness, WitnessPayload } from '@/types/incidents'
import UserAutocomplete from '@/components/ssmsComponents/UserAutocomplete'
import IncidentCrudSection, { type CrudColumn, type CrudFieldConfig } from '@/components/ssmsComponents/incidents/IncidentCrudSection'
import { ARABIC_REGEX, ENGLISH_REGEX } from '@/utils/validation'

type Props = {
  incidentId: string
  onExport?: () => void
  exporting?: boolean
}

const WitnessesSection = ({ incidentId, onExport, exporting }: Props) => {
  const dictionary = useDictionary()
  const { lang: locale } = useParams()
  const isArabic = locale === 'ar'
  const shared = (dictionary['shared'] as any) || {}

  const witnessFormSchema = v.object({
    name: v.pipe(
      v.string(),
      v.nonEmpty(isArabic ? 'الاسم مطلوب' : 'Name is required'),
      v.regex(
        isArabic ? ARABIC_REGEX : ENGLISH_REGEX,
        isArabic ? 'يجب الإدخال بالعربية فقط' : 'Must be in English characters only'
      )
    ),
    jobTitle: v.optional(
      v.pipe(
        v.string(),
        v.check(
          val => val === '' || (isArabic ? ARABIC_REGEX.test(val) : ENGLISH_REGEX.test(val)),
          isArabic ? 'يجب الإدخال بالعربية فقط' : 'Must be in English characters only'
        )
      ),
      ''
    ),
    statement: v.pipe(
      v.string(),
      v.nonEmpty(isArabic ? 'الإفادة مطلوبة' : 'Statement is required'),
      v.regex(
        isArabic ? ARABIC_REGEX : ENGLISH_REGEX,
        isArabic ? 'يجب الإدخال بالعربية فقط' : 'Must be in English characters only'
      )
    ),
    isEmployee: v.boolean(),
    employeeId: v.optional(v.string(), ''),
    witnessDate: v.optional(v.string(), new Date().toISOString().split('T')[0])
  })

  const defaultFormValues: WitnessPayload = {
    name: '',
    jobTitle: '',
    statement: '',
    isEmployee: false,
    employeeId: '',
    witnessDate: new Date().toISOString().split('T')[0]
  }

  const columns: CrudColumn<Witness>[] = [
    {
      header: shared.WitnessName || 'Witness Name',
      render: witness => (
        <Typography variant='body2' fontWeight={600} color='text.primary'>
          {witness.name}
        </Typography>
      )
    },
    {
      header: shared.JobTitle || 'Job Title',
      render: witness => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
          <Typography variant='body2' color='text.secondary'>
            {witness.jobTitle || (witness.isEmployee ? '' : '-')}
          </Typography>
          {witness.isEmployee && (
            <Chip
              label={shared.IsEmployee || 'Employee'}
              size='small'
              color='primary'
              variant='tonal'
              sx={{ height: 18, fontSize: '0.65rem' }}
            />
          )}
        </Box>
      )
    },
    {
      header: shared.Statement || 'Statement',
      render: witness => (
        <Typography
          variant='body2'
          sx={{
            maxWidth: 300,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap'
          }}
        >
          {witness.statement}
        </Typography>
      )
    }
  ]

  const fields: CrudFieldConfig<WitnessPayload>[] = [
    {
      name: 'isEmployee',
      label: shared.IsEmployee || 'Is Employee',
      type: 'custom',
      gridCols: 12,
      render: (field, { setValue }) => (
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 2, width: '100%', py: 2 }}>
          <Typography
            variant='body1'
            fontWeight={!field.value ? 700 : 400}
            color={!field.value ? 'primary.main' : 'text.secondary'}
            sx={{ cursor: 'pointer' }}
            onClick={() => {
              if (field.value) {
                field.onChange(false)
                setValue('name', '')
                setValue('jobTitle', '')
                setValue('employeeId', '')
              }
            }}
          >
            {shared.ExternalWitness || 'External Witness'}
          </Typography>
          <Switch
            checked={field.value}
            onChange={e => {
              const checked = e.target.checked

              field.onChange(checked)

              // Clear fields when toggling
              setValue('name', '')
              setValue('jobTitle', '')
              setValue('employeeId', '')
            }}
            color='primary'
          />
          <Typography
            variant='body1'
            fontWeight={field.value ? 700 : 400}
            color={field.value ? 'primary.main' : 'text.secondary'}
            sx={{ cursor: 'pointer' }}
            onClick={() => {
              if (!field.value) {
                field.onChange(true)
                setValue('name', '')
                setValue('jobTitle', '')
                setValue('employeeId', '')
              }
            }}
          >
            {shared.IsEmployee || 'Internal Employee'}
          </Typography>
        </Box>
      )
    },
    {
      name: 'name',
      label: shared.WitnessName || 'Witness Name',
      type: 'custom',
      gridCols: 12,
      render: (field, { control, getValues, setValue, watch }) => {
        const isEmp = watch('isEmployee')

        if (isEmp) {
          const selectedUser = field.value
            ? {
                id: getValues('employeeId'),
                fullName: field.value,
                jobTitle: getValues('jobTitle')
              }
            : null

          return (
            <UserAutocomplete
              label={shared.SelectEmployee || 'Select Employee'}
              value={selectedUser}
              onChange={user => {
                if (user) {
                  field.onChange(user.fullName || '')
                  setValue('jobTitle', user.jobTitle || '')
                  setValue('employeeId', user.id || '')
                } else {
                  field.onChange('')
                  setValue('jobTitle', '')
                  setValue('employeeId', '')
                }
              }}
            />
          )
        }

        return (
          <TextField
            {...field}
            fullWidth
            variant='filled'
            label={shared.WitnessName || 'Witness Name'}
            error={Boolean(control._formState.errors.name)}
            helperText={(control._formState.errors.name as any)?.message}
          />
        )
      }
    },
    {
      name: 'jobTitle',
      label: shared.JobTitle || 'Job Title',
      type: 'custom',
      gridCols: 12,
      render: (field, { control, getValues, setValue, watch }) => {
        const isEmp = watch('isEmployee')

        return (
          <TextField
            {...field}
            fullWidth
            variant='filled'
            label={shared.JobTitle || 'Job Title'}
            disabled={isEmp}
            error={Boolean(control._formState.errors.jobTitle)}
            helperText={(control._formState.errors.jobTitle as any)?.message}
          />
        )
      }
    },
    {
      name: 'statement',
      label: shared.Statement || 'Statement',
      type: 'textarea',
      gridCols: 12
    }
  ]

  return (
    <IncidentCrudSection<Witness & { id: string }, WitnessPayload>
      incidentId={incidentId}
      title={shared.Witnesses || 'Witnesses'}
      icon='ri-group-line'
      iconBgColor='info.lighter'
      iconColor='info.main'
      addLabel={shared.AddWitness || 'Add Witness'}
      entityLabel={shared.Witness || 'Witness'}
      noDataMessage={shared.noWitnessesRecorded}
      columns={columns}
      formSchema={witnessFormSchema}
      defaultFormValues={defaultFormValues}
      fields={fields}
      useData={useWitnesses as any}
      createService={createWitness}
      updateService={updateWitness}
      deleteService={deleteWitness}
      getItemName={item => item.name}
      addPermission='Incidents.Edit'
      editPermission='Incidents.Edit'
      deletePermission='Incidents.Delete'
      onExport={onExport}
      exporting={exporting}
      mapItemToFormValues={item => ({
        name: item.name,
        jobTitle: item.jobTitle || '',
        statement: item.statement || '',
        isEmployee: item.isEmployee || false,
        employeeId: item.employeeId || '',
        witnessDate: item.witnessDate || new Date().toISOString().split('T')[0]
      })}
    />
  )
}

export default WitnessesSection
