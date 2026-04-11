import { useDictionary } from '@/contexts/DictionaryContext'

import { Typography } from '@mui/material'
import * as v from 'valibot'

import { useWitnesses } from '@/hooks/useWitnesses'
import { createWitness, deleteWitness, updateWitness } from '@/services/incidentService'
import type { Witness, WitnessPayload } from '@/types/incidents'
import IncidentCrudSection, { type CrudColumn, type CrudFieldConfig } from '@/components/ssmsComponents/IncidentCrudSection'

type Props = {
  incidentId: string
}

const witnessFormSchema = v.object({
  name: v.pipe(v.string(), v.nonEmpty('Name is required')),
  jobTitle: v.pipe(v.string(), v.nonEmpty('Job title is required')),
  statement: v.pipe(v.string(), v.nonEmpty('Statement is required'))
})

const defaultFormValues: WitnessPayload = {
  name: '',
  jobTitle: '',
  statement: ''
}

const WitnessesSection = ({ incidentId }: Props) => {
  const dictionary = useDictionary()
  const shared = (dictionary['shared'] as any) || {}

  const columns: CrudColumn<Witness>[] = [
    {
      header: shared.WitnessName || 'Witness Name',
      render: witness => (
        <Typography variant='body2' fontWeight={600} color='text.primary'>
          {witness.name}
        </Typography>
      )
    },
    { header: shared.JobTitle || 'Job Title', render: witness => witness.jobTitle },
    {
      header: shared.Statement || 'Statement',
      render: witness => (
        <Typography variant='body2' sx={{ 
          maxWidth: 300, 
          overflow: 'hidden', 
          textOverflow: 'ellipsis', 
          whiteSpace: 'nowrap' 
        }}>
          {witness.statement}
        </Typography>
      )
    }
  ]

  const fields: CrudFieldConfig<WitnessPayload>[] = [
    { name: 'name', label: shared.WitnessName || 'Witness Name', type: 'text' },
    { name: 'jobTitle', label: shared.JobTitle || 'Job Title', type: 'text' },
    { name: 'statement', label: shared.Statement || 'Witness Statement', type: 'textarea', gridCols: 2 }
  ]

  return (
    <IncidentCrudSection<Witness, WitnessPayload>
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
      useData={useWitnesses}
      createService={createWitness}
      updateService={updateWitness}
      deleteService={deleteWitness}
      getItemName={item => item.name}
      mapItemToFormValues={item => ({
        name: item.name,
        jobTitle: item.jobTitle,
        statement: item.statement
      })}
    />
  )
}

export default WitnessesSection
