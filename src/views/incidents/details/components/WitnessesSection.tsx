'use client'

import { useParams } from 'next/navigation'

import { Typography, Box, TextField, Switch, Chip } from '@mui/material'
import * as v from 'valibot'

import { useDictionary } from '@/contexts/DictionaryContext'
import { useWitnesses } from '@/hooks/useWitnesses'
import { createWitness, deleteWitness, updateWitness } from '@/services/incident'
import type { Witness, WitnessPayload } from '@/types/incidents'
import UserPicker from '@/components/ssmsComponents/UserPicker'
import IncidentCrudSection, {
  type CrudColumn,
  type CrudFieldConfig
} from '@/components/ssmsComponents/incidents/IncidentCrudSection'
import { ARABIC_REGEX, ENGLISH_REGEX } from '@/utils/validation'

import { PERMISSIONS } from '@/features/permissions/constants/permissions'

type Props = {
  incidentId: string
  onExport?: () => void
  exporting?: boolean
}

const WitnessesSection = ({ incidentId, onExport, exporting }: Props) => {
  const dictionary = useDictionary()
  const { lang } = useParams()
  const locale = lang as string
  const isArabic = locale === 'ar'
  const shared = (dictionary['shared'] as any) || {}

  const witnessFormSchema = v.object({
    name: v.pipe(
      v.string(),
      v.nonEmpty(shared.NameRequired || 'Name is required'),
      v.check(
        val => ARABIC_REGEX.test(val) || ENGLISH_REGEX.test(val),
        shared.ArabicOrEnglish || 'Must be in Arabic or English characters'
      )
    ),
    jobTitle: v.optional(
      v.pipe(
        v.string(),
        v.check(
          val => val === '' || ARABIC_REGEX.test(val) || ENGLISH_REGEX.test(val),
          shared.ArabicOrEnglish || 'Must be in Arabic or English characters'
        )
      ),
      ''
    ),
    statement: v.pipe(
      v.string(),
      v.nonEmpty(shared.StatementRequired || 'Statement is required'),
      v.check(
        val => ARABIC_REGEX.test(val) || ENGLISH_REGEX.test(val),
        shared.ArabicOrEnglish || 'Must be in Arabic or English characters'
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
    isEmployee: true,
    employeeId: '',
    witnessDate: new Date().toISOString().split('T')[0]
  }

  const columns: CrudColumn<Witness>[] = [
    {
      header: shared.WitnessName || 'Witness Name',
      render: witness => (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
          <Typography variant='body2' fontWeight={600} color='text.primary'>
            {witness.name}
          </Typography>
          <Chip
            label={
              witness.isEmployee
                ? shared.InternalEmployee || 'Internal Employee'
                : shared.ExternalWitness || 'External Witness'
            }
            size='small'
            color={witness.isEmployee ? 'primary' : 'default'}
            variant='tonal'
            sx={{ height: 18, fontSize: '0.65rem', width: 'fit-content' }}
          />
        </Box>
      )
    },
    {
      header: shared.JobTitle || 'Job Title',
      render: witness => (
        <Typography variant='body2' color='text.secondary'>
          {witness.jobTitle || '-'}
        </Typography>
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
      render: (field, { setValue, watch }, errors) => {
        const isEmp = watch('isEmployee')

        if (isEmp) {
          return (
            <UserPicker
              label={shared.SelectEmployee || 'Select Employee'}
              value={field.value || ''}
              error={Boolean(errors?.name)}
              helperText={(errors?.name as any)?.message}
              locale={locale}
              onChange={(name, jobTitle, userId) => {
                field.onChange(name)
                if (jobTitle) setValue('jobTitle', jobTitle)
                if (userId) setValue('employeeId', userId)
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
            error={Boolean(errors?.name)}
            helperText={(errors?.name as any)?.message}
          />
        )
      }
    },
    {
      name: 'jobTitle',
      label: shared.JobTitle || 'Job Title',
      type: 'text',
      gridCols: 12,
      hidden: (watch: any) => watch('isEmployee')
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
      addPermission={PERMISSIONS.INCIDENTS.EDIT}
      editPermission={PERMISSIONS.INCIDENTS.EDIT}
      deletePermission={PERMISSIONS.INCIDENTS.DELETE}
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
